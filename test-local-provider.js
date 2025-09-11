import { LocalProvider } from './src/services/AIProviders/LocalProvider.js';

async function testLocalProvider() {
    console.log('Testing Local Provider...\n');
    
    const provider = new LocalProvider();
    const testDescription = "When a user wants to register, they first fill out a form with their details. The system validates the information and checks if the email already exists. If it exists, show an error. Otherwise, create the account, send a confirmation email, and redirect to the dashboard.";
    
    try {
        // Test connection
        const connectionTest = await provider.testConnection();
        console.log('Connection Test:', connectionTest.message);
        
        // Test flowchart generation
        console.log('\nGenerating flowchart...');
        const flowchart = await provider.process(testDescription, 'flowchart');
        console.log('Flowchart:', flowchart);
        
        // Test sequence diagram generation
        console.log('\nGenerating sequence diagram...');
        const sequence = await provider.process(testDescription, 'sequence');
        console.log('Sequence:', sequence);
        
        console.log('\n✅ Local Provider test completed successfully!');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

testLocalProvider();