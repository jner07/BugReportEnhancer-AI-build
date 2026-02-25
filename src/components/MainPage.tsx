import { useState } from 'react';
import axios from 'axios';
import DropZone from './DropZone';

interface MainPageProps {
    onOpenSettings: () => void;
}

interface StatusState {
    type: 'loading' | 'success' | 'error';
    message: string;
    issueUrl?: string;
}

export default function MainPage({ onOpenSettings }: MainPageProps) {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [notes, setNotes] = useState('');
    const [status, setStatus] = useState<StatusState | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleFileSelect = (selectedFile: File) => {
        setFile(selectedFile);
        const reader = new FileReader();
        reader.onload = (e) => {
            setPreview(e.target?.result as string);
        };
        reader.readAsDataURL(selectedFile);
        setStatus(null);
    };

    const handleFileRemove = () => {
        setFile(null);
        setPreview(null);
        setStatus(null);
    };

    const handleSubmit = async () => {
        if (!file) {
            setStatus({ type: 'error', message: 'Please drop a screenshot first.' });
            return;
        }

        setIsSubmitting(true);
        setStatus({ type: 'loading', message: 'Analyzing screenshot with AI...' });

        try {
            // Step 1: Analyze image with GROQ
            const analyzeFormData = new FormData();
            analyzeFormData.append('screenshot', file);
            analyzeFormData.append('notes', notes);

            const analyzeRes = await axios.post('/api/groq/analyze', analyzeFormData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const analysis: string = analyzeRes.data.analysis;

            setStatus({ type: 'loading', message: 'Creating JIRA ticket...' });

            // Step 2: Create JIRA ticket
            const jiraFormData = new FormData();
            jiraFormData.append('screenshot', file);
            jiraFormData.append('analysis', analysis);
            jiraFormData.append('notes', notes);

            const jiraRes = await axios.post('/api/jira/create', jiraFormData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            setStatus({
                type: 'success',
                message: `✅ JIRA ticket created: ${jiraRes.data.issueKey}`,
                issueUrl: jiraRes.data.issueUrl,
            });
        } catch (err: any) {
            const message =
                err.response?.data?.error || err.message || 'Something went wrong.';
            setStatus({ type: 'error', message: `❌ ${message}` });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="main-page">
            <header className="header">
                <h1 className="header__title">Bug Report Enhancer</h1>
                <button
                    id="settings-btn"
                    className="header__settings-btn"
                    onClick={onOpenSettings}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                    </svg>
                    Settings
                </button>
            </header>

            <DropZone
                file={file}
                preview={preview}
                onFileSelect={handleFileSelect}
                onFileRemove={handleFileRemove}
            />

            <div className="notes-section">
                <label className="notes-section__label" htmlFor="notes">
                    Additional Notes
                </label>
                <textarea
                    id="notes"
                    className="notes-section__textarea"
                    placeholder="Describe the bug, steps to reproduce, expected vs actual behavior..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                />
            </div>

            <button
                id="submit-btn"
                className="submit-btn"
                onClick={handleSubmit}
                disabled={isSubmitting || !file}
            >
                <span className="submit-btn__content">
                    {isSubmitting ? (
                        <>
                            <span className="spinner" />
                            Processing...
                        </>
                    ) : (
                        <>🚀 Analyse and push to JIRA</>
                    )}
                </span>
            </button>

            {status && (
                <div className={`status-message status-message--${status.type}`}>
                    {status.type === 'loading' && <span className="spinner" />}
                    <span>
                        {status.message}
                        {status.issueUrl && (
                            <>
                                {' — '}
                                <a href={status.issueUrl} target="_blank" rel="noopener noreferrer">
                                    View in JIRA →
                                </a>
                            </>
                        )}
                    </span>
                </div>
            )}
        </div>
    );
}
