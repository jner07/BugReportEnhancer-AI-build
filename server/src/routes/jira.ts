import { Router, Request, Response } from 'express';
import multer from 'multer';
import { loadSettings } from '../config';
import { createJiraIssue } from '../services/jira.service';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// POST /api/jira/create — create JIRA bug ticket with screenshot
router.post('/create', upload.single('screenshot'), async (req: Request, res: Response) => {
    try {
        const settings = loadSettings();
        if (!settings?.jiraUrl || !settings?.jiraEmail || !settings?.jiraApiKey || !settings?.jiraProject) {
            res.status(400).json({ error: 'JIRA not configured. Please update settings.' });
            return;
        }

        const file = req.file;
        if (!file) {
            res.status(400).json({ error: 'No screenshot file provided.' });
            return;
        }

        const analysis = (req.body.analysis as string) || '';
        const notes = (req.body.notes as string) || '';

        // Extract a summary line from the analysis (first line or first 100 chars)
        const summaryMatch = analysis.match(/\*\*Summary\*\*[:\s]*(.+)/i);
        let summary = summaryMatch
            ? summaryMatch[1].trim()
            : analysis.split('\n').find((l: string) => l.trim().length > 0)?.trim() || 'Bug Report';

        // Truncate summary to JIRA's limit (255 chars)
        if (summary.length > 255) {
            summary = summary.substring(0, 252) + '...';
        }

        // Build full description
        let description = analysis;
        if (notes) {
            description += `\n\n---\n\n**Reporter Notes:**\n${notes}`;
        }

        const result = await createJiraIssue(
            {
                jiraUrl: settings.jiraUrl,
                jiraProject: settings.jiraProject,
                jiraEmail: settings.jiraEmail,
                jiraApiKey: settings.jiraApiKey,
                jiraIssueType: settings.jiraIssueType || 'Bug',
            },
            summary,
            description,
            file.buffer,
            file.originalname || 'screenshot.png'
        );

        res.json(result);
    } catch (err: any) {
        console.error('JIRA creation error:', err);
        const message = err.response?.data?.errors
            ? JSON.stringify(err.response.data.errors)
            : err.response?.data?.errorMessages?.join(', ')
            || err.message
            || 'Failed to create JIRA ticket.';
        res.status(500).json({ error: message });
    }
});

export default router;
