import express from 'express';
import cors from 'cors';
import path from 'path';
import settingsRouter from './routes/settings';
import groqRouter from './routes/groq';
import jiraRouter from './routes/jira';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Routes
app.use('/api/settings', settingsRouter);
app.use('/api/groq', groqRouter);
app.use('/api/jira', jiraRouter);

// Health check
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`🚀 Bug Report Enhancer server running on http://localhost:${PORT}`);
});

export default app;
