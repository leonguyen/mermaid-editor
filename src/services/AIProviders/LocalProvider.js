import { BaseProvider } from './BaseProvider.js';
import { DiagramRegistry } from '../DiagramGenerators/DiagramRegistry.js';

export class LocalProvider extends BaseProvider {
    constructor() {
        super('Local');
        this.stepPatterns = [
            { pattern: /\b(start|begin|initialize|setup|first)\b/i, type: 'start' },
            { pattern: /\b(end|finish|complete|done|return|final)\b/i, type: 'end' },
            { pattern: /\b(if|check|verify|validate|decide|determine|whether)\b/i, type: 'decision' },
            { pattern: /\b(then|process|execute|perform|calculate|run|send|create|update|delete)\b/i, type: 'process' }
        ];
    }

    async process(description, diagramType) {
        // Local processing doesn't need async, but maintaining interface
        const steps = this.parseDescription(description);
        return this.generateDiagram(steps, diagramType);
    }

    async testConnection() {
        // Local provider is always available
        return {
            success: true,
            message: '✅ Local parser is ready'
        };
    }

    parseDescription(text) {
        const sentences = text.split(/[.!?]+/)
            .map(s => s.trim())
            .filter(s => s.length > 0);
        
        return sentences.map((sentence, index) => ({
            name: this.extractStepName(sentence),
            description: sentence,
            type: this.classifyStep(sentence),
            id: `step${index}`
        }));
    }

    classifyStep(sentence) {
        for (const { pattern, type } of this.stepPatterns) {
            if (pattern.test(sentence)) {
                return type;
            }
        }
        return 'process';
    }

    extractStepName(sentence) {
        sentence = sentence.replace(/^(then |next |after that |finally )/i, '');
        const words = sentence.split(' ')
            .filter(word => !['the', 'a', 'an', 'and', 'or', 'but'].includes(word.toLowerCase()))
            .slice(0, 4);
        return words.join(' ').replace(/[.!?]+$/, '');
    }

    generateDiagram(steps, diagramType) {
        // Try to use registered generator first
        const result = DiagramRegistry.generate(diagramType, steps);
        if (result) {
            return result;
        }
        
        // Fallback to legacy generators for types not yet migrated
        switch (diagramType) {
            case 'class':
                return this.generateClassDiagram(steps);
            case 'state':
                return this.generateStateDiagram(steps);
            case 'er':
                return this.generateERDiagram(steps);
            case 'journey':
                return this.generateUserJourney(steps);
            case 'gantt':
                return this.generateGanttChart(steps);
            case 'pie':
                return this.generatePieChart(steps);
            case 'quadrant':
                return this.generateQuadrantChart(steps);
            case 'requirement':
                return this.generateRequirementDiagram(steps);
            case 'gitgraph':
                return this.generateGitgraph(steps);
            case 'c4':
                return this.generateC4Diagram(steps);
            case 'mindmap':
                return this.generateMindmap(steps);
            case 'timeline':
                return this.generateTimeline(steps);
            case 'sankey':
                return this.generateSankeyDiagram(steps);
            case 'xychart':
                return this.generateXYChart(steps);
            case 'block':
                return this.generateBlockDiagram(steps);
            default:
                return this.generateFlowchart(steps);
        }
    }

    generateFlowchart(steps) {
        let mermaid = ['flowchart TD'];
        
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

    generateSequenceDiagram(steps) {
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

    generateClassDiagram(steps) {
        let mermaid = ['classDiagram'];
        mermaid.push('    class Process {');
        steps.forEach(step => {
            mermaid.push(`        +${step.name.replace(/\s+/g, '')}()`);
        });
        mermaid.push('    }');
        return mermaid.join('\n');
    }

    generateStateDiagram(steps) {
        let mermaid = ['stateDiagram-v2'];
        
        steps.forEach((step, index) => {
            mermaid.push(`    ${step.id} : ${step.name}`);
            if (index < steps.length - 1) {
                mermaid.push(`    ${step.id} --> ${steps[index + 1].id}`);
            }
        });
        
        return mermaid.join('\n');
    }

    generateERDiagram(steps) {
        let mermaid = ['erDiagram'];
        mermaid.push('    PROCESS ||--o{ STEP : contains');
        mermaid.push('    PROCESS {');
        mermaid.push('        string name');
        mermaid.push('        string description');
        mermaid.push('    }');
        mermaid.push('    STEP {');
        mermaid.push('        string id');
        mermaid.push('        string name');
        mermaid.push('        string type');
        mermaid.push('    }');
        return mermaid.join('\n');
    }

    generateUserJourney(steps) {
        let mermaid = ['journey'];
        mermaid.push('    title User Process Journey');
        mermaid.push('    section Process Flow');
        steps.forEach(step => {
            const score = step.type === 'decision' ? '3' : '5';
            mermaid.push(`        ${step.name}: ${score}: User`);
        });
        return mermaid.join('\n');
    }

    generateGanttChart(steps) {
        let mermaid = ['gantt'];
        mermaid.push('    title Process Timeline');
        mermaid.push('    dateFormat  X');
        mermaid.push('    axisFormat %s');
        steps.forEach((step, index) => {
            const start = index;
            const end = index + 1;
            mermaid.push(`    ${step.name} :${start}, ${end}`);
        });
        return mermaid.join('\n');
    }

    generatePieChart(steps) {
        let mermaid = ['pie'];
        mermaid.push('    title Process Steps Distribution');
        const typeCount = {};
        steps.forEach(step => {
            typeCount[step.type] = (typeCount[step.type] || 0) + 1;
        });
        Object.entries(typeCount).forEach(([type, count]) => {
            mermaid.push(`    "${type}" : ${count}`);
        });
        return mermaid.join('\n');
    }

    generateQuadrantChart(steps) {
        let mermaid = ['quadrantChart'];
        mermaid.push('    title Process Complexity vs Impact');
        mermaid.push('    x-axis Low Complexity --> High Complexity');
        mermaid.push('    y-axis Low Impact --> High Impact');
        mermaid.push('    quadrant-1 Quick Wins');
        mermaid.push('    quadrant-2 Major Projects');
        mermaid.push('    quadrant-3 Fill Ins');
        mermaid.push('    quadrant-4 Thankless Tasks');
        steps.forEach((step, index) => {
            const x = step.type === 'decision' ? 0.8 : 0.3;
            const y = index / steps.length;
            mermaid.push(`    ${step.name}: [${x}, ${y}]`);
        });
        return mermaid.join('\n');
    }

    generateRequirementDiagram(steps) {
        let mermaid = ['requirementDiagram'];
        steps.forEach((step, index) => {
            mermaid.push(`    requirement req${index} {`);
            mermaid.push(`        id: ${step.id}`);
            mermaid.push(`        text: ${step.name}`);
            mermaid.push(`        risk: medium`);
            mermaid.push(`        verifymethod: test`);
            mermaid.push('    }');
            if (index > 0) {
                mermaid.push(`    req${index-1} - derives -> req${index}`);
            }
        });
        return mermaid.join('\n');
    }

    generateGitgraph(steps) {
        let mermaid = ['gitGraph'];
        mermaid.push('    commit id: "Start"');
        steps.forEach((step, index) => {
            if (step.type === 'decision') {
                mermaid.push(`    branch ${step.name.replace(/\s+/g, '')}`);
                mermaid.push(`    commit id: "${step.name}"`);
                mermaid.push('    checkout main');
            } else {
                mermaid.push(`    commit id: "${step.name}"`);
            }
        });
        return mermaid.join('\n');
    }

    generateC4Diagram(steps) {
        let mermaid = ['C4Context'];
        mermaid.push('    title System Context Diagram');
        mermaid.push('    Person(user, "User", "System user")');
        mermaid.push('    System(system, "Process System", "Handles the process flow")');
        mermaid.push('    Rel(user, system, "Uses")');
        return mermaid.join('\n');
    }

    generateMindmap(steps) {
        let mermaid = ['mindmap'];
        mermaid.push('  root((Process))');
        steps.forEach(step => {
            mermaid.push(`    ${step.name}`);
        });
        return mermaid.join('\n');
    }

    generateTimeline(steps) {
        let mermaid = ['timeline'];
        mermaid.push('    title Process Timeline');
        steps.forEach((step, index) => {
            mermaid.push(`    Step ${index + 1} : ${step.name}`);
        });
        return mermaid.join('\n');
    }

    generateSankeyDiagram(steps) {
        let mermaid = ['sankey-beta'];
        steps.forEach((step, index) => {
            if (index < steps.length - 1) {
                mermaid.push(`    ${step.name.replace(/\s+/g, '')},${steps[index + 1].name.replace(/\s+/g, '')},10`);
            }
        });
        return mermaid.join('\n');
    }

    generateXYChart(steps) {
        let mermaid = ['xychart-beta'];
        mermaid.push('    title "Process Progress"');
        mermaid.push('    x-axis [Step1, Step2, Step3, Step4, Step5]');
        mermaid.push('    y-axis "Progress" 0 --> 100');
        const progressData = steps.map((_, index) => ((index + 1) / steps.length * 100).toFixed(0)).join(', ');
        mermaid.push(`    line [${progressData}]`);
        return mermaid.join('\n');
    }

    generateBlockDiagram(steps) {
        let mermaid = ['block-beta'];
        mermaid.push('columns 1');
        steps.forEach(step => {
            mermaid.push(`  ${step.name.replace(/\s+/g, '')}`);
        });
        return mermaid.join('\n');
    }
}