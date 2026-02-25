import axios from 'axios';
import FormData from 'form-data';

interface JiraConfig {
    jiraUrl: string;
    jiraProject: string;
    jiraEmail: string;
    jiraApiKey: string;
    jiraIssueType: string;
}

function getAuth(email: string, apiKey: string): string {
    return Buffer.from(`${email}:${apiKey}`).toString('base64');
}

export async function createJiraIssue(
    config: JiraConfig,
    summary: string,
    description: string,
    screenshotBuffer: Buffer,
    screenshotFilename: string
): Promise<{ issueKey: string; issueUrl: string }> {
    const auth = getAuth(config.jiraEmail, config.jiraApiKey);
    const baseUrl = config.jiraUrl.replace(/\/+$/, '');

    // Step 1: Create the issue
    const issuePayload = {
        fields: {
            project: { key: config.jiraProject },
            summary: summary,
            description: {
                type: 'doc',
                version: 1,
                content: [
                    {
                        type: 'paragraph',
                        content: [
                            {
                                type: 'text',
                                text: description,
                            },
                        ],
                    },
                ],
            },
            issuetype: { name: config.jiraIssueType || 'Bug' },
        },
    };

    const createRes = await axios.post(
        `${baseUrl}/rest/api/3/issue`,
        issuePayload,
        {
            headers: {
                Authorization: `Basic ${auth}`,
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
        }
    );

    const issueKey: string = createRes.data.key;
    const issueId: string = createRes.data.id;

    // Step 2: Attach the screenshot
    try {
        const formData = new FormData();
        formData.append('file', screenshotBuffer, {
            filename: screenshotFilename,
            contentType: 'image/png',
        });

        await axios.post(
            `${baseUrl}/rest/api/3/issue/${issueKey}/attachments`,
            formData,
            {
                headers: {
                    Authorization: `Basic ${auth}`,
                    'X-Atlassian-Token': 'no-check',
                    ...formData.getHeaders(),
                },
            }
        );
    } catch (attachErr: any) {
        console.error('Failed to attach screenshot:', attachErr.message);
        // Issue was still created, just attachment failed
    }

    return {
        issueKey,
        issueUrl: `${baseUrl}/browse/${issueKey}`,
    };
}

export async function testJiraConnection(
    jiraUrl: string,
    jiraEmail: string,
    jiraApiKey: string
): Promise<{ success: boolean; message: string }> {
    try {
        const auth = getAuth(jiraEmail, jiraApiKey);
        const baseUrl = jiraUrl.replace(/\/+$/, '');

        const res = await axios.get(`${baseUrl}/rest/api/3/myself`, {
            headers: {
                Authorization: `Basic ${auth}`,
                Accept: 'application/json',
            },
        });

        return {
            success: true,
            message: `Connected as ${res.data.displayName} (${res.data.emailAddress})`,
        };
    } catch (err: any) {
        const status = err.response?.status;
        let message = 'JIRA connection failed.';
        if (status === 401) message = 'Authentication failed. Check email and API token.';
        else if (status === 403) message = 'Access forbidden. Check your permissions.';
        else if (status === 404) message = 'JIRA URL not found. Check the connection URL.';
        else if (err.code === 'ENOTFOUND') message = 'Could not resolve JIRA URL. Check the domain.';
        else message = err.message || message;

        return { success: false, message };
    }
}
