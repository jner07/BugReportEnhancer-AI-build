import Groq from 'groq-sdk';

const LLAMA_SCOUT_MODEL = 'meta-llama/llama-4-scout-17b-16e-instruct';

export async function analyzeScreenshot(
    apiKey: string,
    imageBase64: string,
    mimeType: string,
    userNotes: string
): Promise<string> {
    const groq = new Groq({ apiKey });

    const systemPrompt = `You are an expert QA engineer creating detailed bug reports. 
Analyze the provided screenshot and generate a structured bug report with:
1. **Summary**: A concise one-line summary of the bug
2. **Description**: Detailed description of what you observe in the screenshot
3. **Steps to Reproduce**: If identifiable from the screenshot
4. **Expected Behavior**: What should have happened
5. **Actual Behavior**: What is actually happening (as seen in the screenshot)
6. **Severity**: Critical / Major / Minor / Trivial
7. **Environment**: Any environment details visible in the screenshot

Be thorough but concise. Format using markdown.`;

    const userMessage = userNotes
        ? `Analyze this screenshot and create a bug report. Additional context from the reporter: "${userNotes}"`
        : 'Analyze this screenshot and create a detailed bug report.';

    const response = await groq.chat.completions.create({
        model: LLAMA_SCOUT_MODEL,
        messages: [
            {
                role: 'system',
                content: systemPrompt,
            },
            {
                role: 'user',
                content: [
                    {
                        type: 'text',
                        text: userMessage,
                    },
                    {
                        type: 'image_url',
                        image_url: {
                            url: `data:${mimeType};base64,${imageBase64}`,
                        },
                    },
                ],
            },
        ],
        temperature: 0.3,
        max_tokens: 2048,
    });

    return response.choices[0]?.message?.content || 'Unable to analyze screenshot.';
}

export async function testGroqConnection(apiKey: string): Promise<{ success: boolean; message: string }> {
    try {
        const groq = new Groq({ apiKey });
        const response = await groq.chat.completions.create({
            model: LLAMA_SCOUT_MODEL,
            messages: [{ role: 'user', content: 'Hello, respond with just "OK".' }],
            max_tokens: 10,
        });

        if (response.choices[0]?.message?.content) {
            return { success: true, message: `Connected! Model: ${LLAMA_SCOUT_MODEL}` };
        }
        return { success: false, message: 'No response from GROQ API.' };
    } catch (err: any) {
        return {
            success: false,
            message: err.message || 'Failed to connect to GROQ.',
        };
    }
}
