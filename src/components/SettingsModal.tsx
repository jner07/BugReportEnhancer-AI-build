import { useState, useEffect } from 'react';
import axios from 'axios';
import type { Settings, TestResult } from '../types';

interface SettingsModalProps {
    onClose: () => void;
}

const defaultSettings: Settings = {
    jiraUrl: '',
    jiraProject: '',
    jiraEmail: '',
    jiraApiKey: '',
    jiraIssueType: 'Bug',
    groqApiKey: '',
};

export default function SettingsModal({ onClose }: SettingsModalProps) {
    const [settings, setSettings] = useState<Settings>(defaultSettings);
    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState<string | null>(null);

    const [jiraTest, setJiraTest] = useState<TestResult | null>(null);
    const [groqTest, setGroqTest] = useState<TestResult | null>(null);
    const [isTestingJira, setIsTestingJira] = useState(false);
    const [isTestingGroq, setIsTestingGroq] = useState(false);

    // Load settings on mount
    useEffect(() => {
        axios
            .get('/api/settings')
            .then((res) => {
                if (res.data) {
                    setSettings({ ...defaultSettings, ...res.data });
                }
            })
            .catch(() => {
                // Settings file doesn't exist yet, use defaults
            });
    }, []);

    const updateField = (field: keyof Settings, value: string) => {
        setSettings((prev) => ({ ...prev, [field]: value }));
        setSaveMessage(null);
        setJiraTest(null);
        setGroqTest(null);
    };

    const handleSave = async () => {
        setIsSaving(true);
        setSaveMessage(null);
        try {
            await axios.post('/api/settings', settings);
            setSaveMessage('✅ Settings saved successfully!');
        } catch (err: any) {
            setSaveMessage(`❌ ${err.response?.data?.error || 'Failed to save settings.'}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleTestJira = async () => {
        setIsTestingJira(true);
        setJiraTest(null);
        try {
            const res = await axios.post('/api/settings/test-jira', settings);
            setJiraTest(res.data);
        } catch (err: any) {
            setJiraTest({
                success: false,
                message: err.response?.data?.message || 'JIRA connection failed.',
            });
        } finally {
            setIsTestingJira(false);
        }
    };

    const handleTestGroq = async () => {
        setIsTestingGroq(true);
        setGroqTest(null);
        try {
            const res = await axios.post('/api/settings/test-groq', settings);
            setGroqTest(res.data);
        } catch (err: any) {
            setGroqTest({
                success: false,
                message: err.response?.data?.message || 'GROQ connection failed.',
            });
        } finally {
            setIsTestingGroq(false);
        }
    };

    const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) onClose();
    };

    return (
        <div className="modal-overlay" onClick={handleOverlayClick}>
            <div className="modal" role="dialog" aria-labelledby="settings-title">
                <div className="modal__header">
                    <h2 id="settings-title" className="modal__title">Settings</h2>
                    <button className="modal__close-btn" onClick={onClose} title="Close">
                        ✕
                    </button>
                </div>

                <div className="modal__body">
                    {/* JIRA Connection */}
                    <div className="modal__section">
                        <div className="modal__section-title">JIRA Connection Details</div>

                        <div className="form-group">
                            <label className="form-group__label" htmlFor="jira-url">
                                Connection URL
                            </label>
                            <input
                                id="jira-url"
                                className="form-group__input"
                                type="url"
                                placeholder="https://yourcompany.atlassian.net"
                                value={settings.jiraUrl}
                                onChange={(e) => updateField('jiraUrl', e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-group__label" htmlFor="jira-project">
                                Project Key
                            </label>
                            <input
                                id="jira-project"
                                className="form-group__input"
                                type="text"
                                placeholder="e.g. VWO"
                                value={settings.jiraProject}
                                onChange={(e) => updateField('jiraProject', e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-group__label" htmlFor="jira-email">
                                Email
                            </label>
                            <input
                                id="jira-email"
                                className="form-group__input"
                                type="email"
                                placeholder="yourname@company.com"
                                value={settings.jiraEmail}
                                onChange={(e) => updateField('jiraEmail', e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-group__label" htmlFor="jira-api-key">
                                API Token
                            </label>
                            <input
                                id="jira-api-key"
                                className="form-group__input"
                                type="password"
                                placeholder="Your JIRA API token"
                                value={settings.jiraApiKey}
                                onChange={(e) => updateField('jiraApiKey', e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-group__label" htmlFor="jira-issue-type">
                                Issue Type
                            </label>
                            <input
                                id="jira-issue-type"
                                className="form-group__input"
                                type="text"
                                placeholder="Bug"
                                value={settings.jiraIssueType}
                                onChange={(e) => updateField('jiraIssueType', e.target.value)}
                            />
                        </div>

                        <div className="modal__actions">
                            <button
                                id="test-jira-btn"
                                className="btn btn--secondary"
                                onClick={handleTestJira}
                                disabled={isTestingJira || !settings.jiraUrl || !settings.jiraEmail || !settings.jiraApiKey}
                            >
                                {isTestingJira ? (
                                    <>
                                        <span className="spinner" /> Testing...
                                    </>
                                ) : (
                                    '🔗 Test JIRA Connection'
                                )}
                            </button>
                        </div>

                        {jiraTest && (
                            <div className={`test-result test-result--${jiraTest.success ? 'success' : 'error'}`}>
                                {jiraTest.success ? '✅' : '❌'} {jiraTest.message}
                            </div>
                        )}
                    </div>

                    {/* GROQ API */}
                    <div className="modal__section">
                        <div className="modal__section-title">GROQ API Configuration</div>

                        <div className="form-group">
                            <label className="form-group__label" htmlFor="groq-api-key">
                                GROQ API Key
                            </label>
                            <input
                                id="groq-api-key"
                                className="form-group__input"
                                type="password"
                                placeholder="gsk_..."
                                value={settings.groqApiKey}
                                onChange={(e) => updateField('groqApiKey', e.target.value)}
                            />
                        </div>

                        <div className="modal__actions">
                            <button
                                id="test-groq-btn"
                                className="btn btn--secondary"
                                onClick={handleTestGroq}
                                disabled={isTestingGroq || !settings.groqApiKey}
                            >
                                {isTestingGroq ? (
                                    <>
                                        <span className="spinner" /> Testing...
                                    </>
                                ) : (
                                    '🤖 Test GROQ Connection'
                                )}
                            </button>
                        </div>

                        {groqTest && (
                            <div className={`test-result test-result--${groqTest.success ? 'success' : 'error'}`}>
                                {groqTest.success ? '✅' : '❌'} {groqTest.message}
                            </div>
                        )}
                    </div>

                    {/* Save */}
                    <div className="modal__actions" style={{ marginTop: 8 }}>
                        <button
                            id="save-settings-btn"
                            className="btn btn--primary"
                            onClick={handleSave}
                            disabled={isSaving}
                        >
                            {isSaving ? (
                                <>
                                    <span className="spinner" /> Saving...
                                </>
                            ) : (
                                '💾 Save Settings'
                            )}
                        </button>
                        <button className="btn btn--secondary" onClick={onClose}>
                            Cancel
                        </button>
                    </div>

                    {saveMessage && (
                        <div
                            className={`test-result ${saveMessage.startsWith('✅') ? 'test-result--success' : 'test-result--error'
                                }`}
                            style={{ marginTop: 12 }}
                        >
                            {saveMessage}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
