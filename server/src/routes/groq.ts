import { Router, Request, Response } from 'express';
import multer from 'multer';
import { loadSettings } from '../config';
import { analyzeScreenshot } from '../services/groq.service';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// POST /api/groq/analyze — analyze screenshot with GROQ Llama Scout
router.post('/analyze', upload.single('screenshot'), async (req: Request, res: Response) => {
    try {
        const settings = loadSettings();
        if (!settings?.groqApiKey) {
            res.status(400).json({ error: 'GROQ API key not configured. Please update settings.' });
            return;
        }

        const file = req.file;
        if (!file) {
            res.status(400).json({ error: 'No screenshot file provided.' });
            return;
        }

        const imageBase64 = file.buffer.toString('base64');
        const mimeType = file.mimetype || 'image/png';
        const notes = (req.body.notes as string) || '';

        const analysis = await analyzeScreenshot(settings.groqApiKey, imageBase64, mimeType, notes);

        res.json({ analysis });
    } catch (err: any) {
        console.error('GROQ analysis error:', err);
        res.status(500).json({
            error: err.message || 'Failed to analyze screenshot.',
        });
    }
});

export default router;
