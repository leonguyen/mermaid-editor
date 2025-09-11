import { BaseProvider } from './BaseProvider.js';

export class ClaudeProvider extends BaseProvider {
    constructor(apiKey, model = 'claude-3-5-sonnet-20241022') {
        super('Claude');
        this.apiKey = apiKey;
        this.model = model;
        this.apiUrl = 'https://api.anthropic.com/v1/messages';
    }

    async process(description, diagramType) {
        if (!this.apiKey) {
            throw new Error('Claude API key is required');
        }

        const prompt = this.createPrompt(description, diagramType);

        const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': this.apiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: this.model,
                max_tokens: 1000,
                messages: [
                    { 
                        role: 'user', 
                        content: prompt 
                    }
                ]
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`Claude request failed: ${response.statusText} - ${errorData.error?.message || 'Unknown error'}`);
        }

        const data = await response.json();
        return this.extractMermaidCode(data.content[0].text);
    }

    async testConnection() {
        if (!this.apiKey) {
            return { 
                success: false, 
                message: '❌ Please enter your Claude API key' 
            };
        }

        try {
            // Test with a simple request
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': this.apiKey,
                    'anthropic-version': '2023-06-01'
                },
                body: JSON.stringify({
                    model: this.model,
                    max_tokens: 10,
                    messages: [
                        { 
                            role: 'user', 
                            content: 'Hello' 
                        }
                    ]
                })
            });

            if (response.ok) {
                return { 
                    success: true, 
                    message: `✅ Connected to Claude successfully! Model: ${this.model}` 
                };
            } else {
                const errorData = await response.json().catch(() => ({}));
                return { 
                    success: false, 
                    message: `❌ Claude connection failed: ${errorData.error?.message || response.statusText}` 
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
    }

    /**
     * Get available Claude models
     * @returns {Array<string>} Array of model names
     */
    getAvailableModels() {
        return [
            'claude-3-5-sonnet-20241022',
            'claude-3-5-haiku-20241022',
            'claude-3-opus-20240229',
            'claude-3-sonnet-20240229',
            'claude-3-haiku-20240307'
        ];
    }
}