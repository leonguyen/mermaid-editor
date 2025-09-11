import { AIProviderFactory } from './src/services/AIProviders/AIProviderFactory.js';

async function testFactory() {
    console.log('Testing AI Provider Factory...\n');
    
    try {
        // Test available providers
        const providers = AIProviderFactory.getAvailableProviders();
        console.log('Available providers:', providers);
        
        // Test creating local provider
        console.log('\nCreating local provider...');
        const localProvider = AIProviderFactory.create('local');
        console.log('Local provider created:', localProvider.name);
        
        // Test creating ollama provider
        console.log('\nCreating ollama provider...');
        const ollamaProvider = AIProviderFactory.create('ollama', {
            url: 'http://localhost:11434',
            model: 'llama3.2'
        });
        console.log('Ollama provider created:', ollamaProvider.name);
        
        // Test creating openai provider
        console.log('\nCreating openai provider...');
        const openaiProvider = AIProviderFactory.create('openai', {
            apiKey: 'test-key',
            model: 'gpt-4'
        });
        console.log('OpenAI provider created:', openaiProvider.name);
        
        // Test invalid provider
        console.log('\nTesting invalid provider...');
        try {
            AIProviderFactory.create('invalid');
        } catch (error) {
            console.log('Expected error for invalid provider:', error.message);
        }
        
        console.log('\n✅ Factory test completed successfully!');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

testFactory();