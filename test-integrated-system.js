import { AIProviderFactory } from './src/services/AIProviders/AIProviderFactory.js';
import { DiagramRegistry } from './src/services/DiagramGenerators/DiagramRegistry.js';
import { FlowchartGenerator } from './src/services/DiagramGenerators/FlowchartGenerator.js';
import { SequenceGenerator } from './src/services/DiagramGenerators/SequenceGenerator.js';

async function testIntegratedSystem() {
    console.log('Testing Integrated System...\n');
    
    // Register diagram generators
    console.log('Registering diagram generators...');
    DiagramRegistry.register(new FlowchartGenerator());
    DiagramRegistry.register(new SequenceGenerator());
    
    const testDescription = "When a user wants to register, they first fill out a form with their details. The system validates the information and checks if the email already exists. If it exists, show an error. Otherwise, create the account, send a confirmation email, and redirect to the dashboard.";
    
    try {
        // Create local provider
        const provider = AIProviderFactory.create('local');
        
        // Test with registered generators
        console.log('Testing with registered flowchart generator:');
        const flowchart = await provider.process(testDescription, 'flowchart');
        console.log(flowchart);
        
        console.log('\nTesting with registered sequence generator:');
        const sequence = await provider.process(testDescription, 'sequence');
        console.log(sequence);
        
        // Test with fallback generator
        console.log('\nTesting with fallback class generator:');
        const classDigram = await provider.process(testDescription, 'class');
        console.log(classDigram);
        
        console.log('\n✅ Integrated system test completed successfully!');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

testIntegratedSystem();