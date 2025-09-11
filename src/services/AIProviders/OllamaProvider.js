import { BaseProvider } from './BaseProvider.js';

export class OllamaProvider extends BaseProvider {
    constructor(url = 'http://localhost:11434', model = 'llama3.2') {
        super('Ollama');
        this.url = url;
        this.model = model;
    }

    async process(description, diagramType) {
        const prompt = this.createPrompt(description, diagramType);

        const response = await fetch(`${this.url}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: this.model,
                prompt: prompt,
                stream: false
            })
        });

        if (!response.ok) {
            throw new Error(`Ollama request failed: ${response.statusText}`);
        }

        const data = await response.json();
        return this.extractMermaidCode(data.response);
    }

    async testConnection() {
        try {
            const response = await fetch(`${this.url}/api/tags`);
            if (response.ok) {
                const data = await response.json();
                const modelExists = data.models.some(m => m.name.includes(this.model));
                if (modelExists) {
                    return {
                        success: true,
                        message: `✅ Connected to Ollama! Model "${this.model}" is available.`
                    };
                } else {
                    const availableModels = data.models.map(m => m.name).join(', ');
                    return {
                        success: false,
                        message: `⚠️ Connected to Ollama, but model "${this.model}" not found. Available models: ${availableModels}`
                    };
                }
            } else {
                return {
                    success: false,
                    message: '❌ Failed to connect to Ollama. Check URL and ensure Ollama is running.'
                };
            }
        } catch (error) {
            return {
                success: false,
                message: `❌ Connection failed: ${error.message}`
            };
        }
    }

    setUrl(url) {
        this.url = url;
    }

    setModel(model) {
        this.model = model;
    }
}