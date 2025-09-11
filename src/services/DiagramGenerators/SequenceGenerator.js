import { BaseDiagramGenerator } from './BaseDiagramGenerator.js';

export class SequenceGenerator extends BaseDiagramGenerator {
    constructor() {
        super('sequence', 'Sequence Diagram - Interactions between actors/objects over time');
    }

    generate(steps) {
        if (!this.validate(steps)) {
            throw new Error('Invalid steps for sequence diagram generation');
        }

        let mermaid = ['sequenceDiagram'];
        mermaid.push('    participant U as User');
        mermaid.push('    participant S as System');
        
        steps.forEach((step, index) => {
            if (step.type === 'decision') {
                mermaid.push(`    S->>S: ${step.name}?`);
            } else {
                const participant = index % 2 === 0 ? 'U->>S' : 'S->>U';
                mermaid.push(`    ${participant}: ${step.name}`);
            }
        });
        
        return mermaid.join('\n');
    }
}