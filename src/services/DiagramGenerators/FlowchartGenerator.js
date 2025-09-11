import { BaseDiagramGenerator } from './BaseDiagramGenerator.js';

export class FlowchartGenerator extends BaseDiagramGenerator {
    constructor() {
        super('flowchart', 'Flowchart - Process flows and decision trees');
    }

    generate(steps) {
        if (!this.validate(steps)) {
            throw new Error('Invalid steps for flowchart generation');
        }

        let mermaid = ['flowchart TD'];
        
        // Generate node definitions
        steps.forEach(step => {
            let nodeDefinition;
            switch (step.type) {
                case 'start':
                    nodeDefinition = `    ${step.id}([${step.name}])`;
                    break;
                case 'end':
                    nodeDefinition = `    ${step.id}([${step.name}])`;
                    break;
                case 'decision':
                    nodeDefinition = `    ${step.id}{${step.name}?}`;
                    break;
                default:
                    nodeDefinition = `    ${step.id}[${step.name}]`;
            }
            mermaid.push(nodeDefinition);
        });
        
        // Generate connections
        for (let i = 0; i < steps.length - 1; i++) {
            const current = steps[i].id;
            const next = steps[i + 1].id;
            
            if (steps[i].type === 'decision') {
                mermaid.push(`    ${current} -->|Yes| ${next}`);
            } else {
                mermaid.push(`    ${current} --> ${next}`);
            }
        }
        
        return mermaid.join('\n');
    }

    validate(steps) {
        return super.validate(steps) && steps.every(step => 
            step.hasOwnProperty('id') && 
            step.hasOwnProperty('name') && 
            step.hasOwnProperty('type')
        );
    }
}