export interface Settings {
    jiraUrl: string;
    jiraProject: string;
    jiraEmail: string;
    jiraApiKey: string;
    jiraIssueType: string;
    groqApiKey: string;
}

export interface TestResult {
    success: boolean;
    message: string;
}

export interface AnalyzeResponse {
    analysis: string;
}

export interface JiraCreateResponse {
    issueKey: string;
    issueUrl: string;
}
