import { BaseProvider } from './BaseProvider.js';

export class OpenAIProvider extends BaseProvider {
    constructor(apiKey, model = 'gpt-4') {
        super('OpenAI');
        this.apiKey = apiKey;
        this.model = model;
        this.setApiUrl(model);
    }

    setApiUrl(model) {
        // All models use OpenAI API directly
        this.apiUrl = 'https://api.openai.com/v1/chat/completions';
    }

    async process(description, diagramType) {
        if (!this.apiKey) {
            throw new Error('OpenAI API key is required');
        }

        const prompt = this.createPrompt(description, diagramType);

        // Use Responses API for GPT-5, Chat API for others
        if (this.model === 'gpt-5') {
            return await this.processWithResponsesAPI(prompt);
        } else {
            return await this.processWithChatAPI(prompt);
        }
    }

    async processWithResponsesAPI(prompt) {
        const response = await fetch('https://api.openai.com/v1/responses', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`
            },
            body: JSON.stringify({
                model: this.model,
                input: [
                    {
                        role: 'user',
                        content: `You are an expert at creating Mermaid diagrams from process descriptions. ${prompt}`
                    }
                ]
            })
        });

        if (!response.ok) {
            let errorMessage = `OpenAI request failed: ${response.status} ${response.statusText}`;
            try {
                const errorData = await response.json();
                if (errorData.error && errorData.error.message) {
                    errorMessage += ` - ${errorData.error.message}`;
                }
            } catch (e) {
                // If we can't parse the error response, just use the status
            }
            throw new Error(errorMessage);
        }

        const data = await response.json();
        return this.extractMermaidCode(data.output_text);
    }

    async processWithChatAPI(prompt) {
        const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`
            },
            body: JSON.stringify({
                model: this.model,
                messages: [
                    { role: 'system', content: 'You are an expert at creating Mermaid diagrams from process descriptions.' },
                    { role: 'user', content: prompt }
                ],
                max_tokens: 1000,
                temperature: 0.3
            })
        });

        if (!response.ok) {
            let errorMessage = `OpenAI request failed: ${response.status} ${response.statusText}`;
            try {
                const errorData = await response.json();
                if (errorData.error && errorData.error.message) {
                    errorMessage += ` - ${errorData.error.message}`;
                }
            } catch (e) {
                // If we can't parse the error response, just use the status
            }
            throw new Error(errorMessage);
        }

        const data = await response.json();
        return this.extractMermaidCode(data.choices[0].message.content);
    }

    async testConnection() {
        if (!this.apiKey) {
            return {
                success: false,
                message: '❌ Please enter your OpenAI API key'
            };
        }

        try {
            const response = await fetch('https://api.openai.com/v1/models', {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`
                }
            });

            if (response.ok) {
                return {
                    success: true,
                    message: '✅ Connected to OpenAI successfully!'
                };
            } else {
                return {
                    success: false,
                    message: '❌ Invalid API key or connection failed'
                };
            }
        } catch (error) {
            return {
                success: false,
                message: `❌ Connection failed: ${error.message}`
            };
        }
    }

    setApiKey(apiKey) {
        this.apiKey = apiKey;
    }

    setModel(model) {
        this.model = model;
        this.setApiUrl(model);
    }
}