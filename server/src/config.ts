import fs from 'fs';
import path from 'path';

export interface AppSettings {
    jiraUrl: string;
    jiraProject: string;
    jiraEmail: string;
    jiraApiKey: string;
    jiraIssueType: string;
    groqApiKey: string;
}

const SETTINGS_PATH = path.join(__dirname, '..', 'settings.json');

export function loadSettings(): AppSettings | null {
    try {
        if (fs.existsSync(SETTINGS_PATH)) {
            const data = fs.readFileSync(SETTINGS_PATH, 'utf-8');
            return JSON.parse(data) as AppSettings;
        }
        return null;
    } catch {
        return null;
    }
}

export function saveSettings(settings: AppSettings): void {
    fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2), 'utf-8');
}
