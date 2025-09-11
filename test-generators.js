import { DiagramRegistry } from './src/services/DiagramGenerators/DiagramRegistry.js';
import { FlowchartGenerator } from './src/services/DiagramGenerators/FlowchartGenerator.js';
import { SequenceGenerator } from './src/services/DiagramGenerators/SequenceGenerator.js';

async function testGenerators() {
    console.log('Testing Diagram Generators...\n');
    
    // Sample steps data
    const testSteps = [
        { id: 'step0', name: 'Start registration', type: 'start' },
        { id: 'step1', name: 'Fill form', type: 'process' },
        { id: 'step2', name: 'Validate data', type: 'decision' },
        { id: 'step3', name: 'Create account', type: 'process' },
        { id: 'step4', name: 'Send email', type: 'end' }
    ];
    
    try {
        // Register generators
        console.log('Registering generators...');
        DiagramRegistry.register(new FlowchartGenerator());
        DiagramRegistry.register(new SequenceGenerator());
        
        console.log('Available types:', DiagramRegistry.getAvailableTypes());
        console.log('All generators:', DiagramRegistry.getAllGenerators());
        
        // Test flowchart generation
        console.log('\nTesting Flowchart Generator:');
        const flowchart = DiagramRegistry.generate('flowchart', testSteps);
        console.log(flowchart);
        
        // Test sequence generation
        console.log('\nTesting Sequence Generator:');
        const sequence = DiagramRegistry.generate('sequence', testSteps);
        console.log(sequence);
        
        // Test unknown type
        console.log('\nTesting unknown type:');
        const unknown = DiagramRegistry.generate('unknown', testSteps);
        console.log('Unknown result:', unknown);
        
        console.log('\n✅ Generator test completed successfully!');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

testGenerators();