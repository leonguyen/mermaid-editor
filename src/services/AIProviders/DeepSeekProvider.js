import { BaseProvider } from './BaseProvider.js';

export class DeepSeekProvider extends BaseProvider {
    constructor(apiKey, model = 'deepseek-chat') {
        super('DeepSeek');
        this.apiKey = apiKey;
        this.model = model;
        this.apiUrl = 'https://api.deepseek.com/v1/chat/completions';
    }

    async process(description, diagramType) {
        if (!this.apiKey) {
            throw new Error('DeepSeek API key is required');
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
                    { role: 'system', content: 'You are an expert at creating Mermaid diagrams from process descriptions. Always respond with only the Mermaid code, no explanations.' },
                    { role: 'user', content: prompt }
                ],
                max_tokens: 1000,
                temperature: 0.3,
                stream: false
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`DeepSeek request failed: ${response.statusText} - ${errorData.error?.message || 'Unknown error'}`);
        }

        const data = await response.json();
        return this.extractMermaidCode(data.choices[0].message.content);
    }

    async testConnection() {
        if (!this.apiKey) {
            return { 
                success: false, 
                message: '❌ Please enter your DeepSeek API key' 
            };
        }

        try {
            // Test with a simple request
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [
                        { role: 'user', content: 'Hello' }
                    ],
                    max_tokens: 10
                })
            });

            if (response.ok) {
                return { 
                    success: true, 
                    message: `✅ Connected to DeepSeek successfully! Model: ${this.model}` 
                };
            } else {
                const errorData = await response.json().catch(() => ({}));
                return { 
                    success: false, 
                    message: `❌ DeepSeek connection failed: ${errorData.error?.message || response.statusText}` 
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
     * Get available DeepSeek models
     * @returns {Array<string>} Array of model names
     */
    getAvailableModels() {
        return [
            'deepseek-chat',
            'deepseek-coder'
        ];
    }
}