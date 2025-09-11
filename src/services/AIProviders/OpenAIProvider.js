import { BaseProvider } from './BaseProvider.js';

export class OpenAIProvider extends BaseProvider {
    constructor(apiKey, model = 'gpt-4') {
        super('OpenAI');
        this.apiKey = apiKey;
        this.model = model;
        this.apiUrl = 'https://api.openai.com/v1/chat/completions';
    }

    async process(description, diagramType) {
        if (!this.apiKey) {
            throw new Error('OpenAI API key is required');
        }

        const prompt = this.createPrompt(description, diagramType);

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
            throw new Error(`OpenAI request failed: ${response.statusText}`);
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
    }
}