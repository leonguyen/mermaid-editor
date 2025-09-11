import { OpenAIProvider } from './OpenAIProvider.js';
import { OllamaProvider } from './OllamaProvider.js';
import { LocalProvider } from './LocalProvider.js';
import { ClaudeProvider } from './ClaudeProvider.js';
import { DeepSeekProvider } from './DeepSeekProvider.js';

export class AIProviderFactory {
    static providers = new Map([
        ['openai', OpenAIProvider],
        ['ollama', OllamaProvider],
        ['local', LocalProvider],
        ['claude', ClaudeProvider],
        ['deepseek', DeepSeekProvider]
    ]);

    /**
     * Create AI provider instance
     * @param {string} type - Provider type ('openai', 'ollama', 'local')
     * @param {Object} config - Provider configuration
     * @returns {BaseProvider} Provider instance
     */
    static create(type, config = {}) {
        const ProviderClass = this.providers.get(type.toLowerCase());
        
        if (!ProviderClass) {
            throw new Error(`Unknown provider type: ${type}`);
        }

        switch (type.toLowerCase()) {
            case 'openai':
                return new ProviderClass(config.apiKey, config.model);
            case 'ollama':
                return new ProviderClass(config.url, config.model);
            case 'local':
                return new ProviderClass();
            case 'claude':
                return new ProviderClass(config.apiKey, config.model);
            case 'deepseek':
                return new ProviderClass(config.apiKey, config.model);
            default:
                throw new Error(`Unsupported provider: ${type}`);
        }
    }

    /**
     * Get list of available providers
     * @returns {Array<string>} Array of provider names
     */
    static getAvailableProviders() {
        return Array.from(this.providers.keys());
    }

    /**
     * Register a new provider
     * @param {string} name - Provider name
     * @param {Class} ProviderClass - Provider class
     */
    static register(name, ProviderClass) {
        this.providers.set(name.toLowerCase(), ProviderClass);
    }
}