import { Router, Request, Response } from 'express';
import { loadSettings, saveSettings, AppSettings } from '../config';
import { testJiraConnection } from '../services/jira.service';
import { testGroqConnection } from '../services/groq.service';

const router = Router();

// GET /api/settings — load saved settings
router.get('/', (_req: Request, res: Response) => {
    const settings = loadSettings();
    if (settings) {
        res.json(settings);
    } else {
        res.json(null);
    }
});

// POST /api/settings — save settings
router.post('/', (req: Request, res: Response) => {
    try {
        const settings: AppSettings = req.body;
        saveSettings(settings);
        res.json({ success: true });
    } catch (err: any) {
        res.status(500).json({ error: err.message || 'Failed to save settings.' });
    }
});

// POST /api/settings/test-jira — test JIRA connection
router.post('/test-jira', async (req: Request, res: Response) => {
    const { jiraUrl, jiraEmail, jiraApiKey } = req.body;

    if (!jiraUrl || !jiraEmail || !jiraApiKey) {
        res.status(400).json({ success: false, message: 'Missing JIRA credentials.' });
        return;
    }

    const result = await testJiraConnection(jiraUrl, jiraEmail, jiraApiKey);
    res.json(result);
});

// POST /api/settings/test-groq — test GROQ connection
router.post('/test-groq', async (req: Request, res: Response) => {
    const { groqApiKey } = req.body;

    if (!groqApiKey) {
        res.status(400).json({ success: false, message: 'Missing GROQ API key.' });
        return;
    }

    const result = await testGroqConnection(groqApiKey);
    res.json(result);
});

export default router;
