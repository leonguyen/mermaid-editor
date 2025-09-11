// Base AI Provider class
export class BaseProvider {
    constructor(name) {
        this.name = name;
    }

    /**
     * Process description and generate mermaid code
     * @param {string} description - Process description
     * @param {string} diagramType - Type of diagram to generate
     * @returns {Promise<string>} Generated mermaid code
     */
    async process(description, diagramType) {
        throw new Error('process() method must be implemented by subclass');
    }

    /**
     * Test connection to the AI service
     * @returns {Promise<{success: boolean, message: string}>}
     */
    async testConnection() {
        throw new Error('testConnection() method must be implemented by subclass');
    }

    /**
     * Create standardized prompt for AI services
     * @param {string} description - Process description
     * @param {string} diagramType - Type of diagram
     * @returns {string} Formatted prompt
     */
    createPrompt(description, diagramType) {
        return `Convert the following process description into a Mermaid ${diagramType} diagram.

Process Description:
${description}

Requirements:
1. Generate ONLY the Mermaid code, no explanations
2. Use appropriate node shapes for different step types:
   - Start/End: ([text])
   - Decision: {text?}
   - Process: [text]
3. Keep node labels concise but descriptive
4. Ensure proper syntax for ${diagramType} diagrams
5. Include appropriate connections between nodes

Return only the Mermaid code starting with "${diagramType} TD" or similar.`;
    }

    /**
     * Extract mermaid code from AI response
     * @param {string} response - Raw AI response
     * @returns {string} Cleaned mermaid code
     */
    extractMermaidCode(response) {
        // Extract mermaid code from response
        const codeBlockMatch = response.match(/```(?:mermaid)?\n?(.*?)\n?```/s);
        if (codeBlockMatch) {
            return codeBlockMatch[1].trim();
        }
        
        // If no code block, look for flowchart/sequence/state keywords
        const lines = response.split('\n');
        const startIndex = lines.findIndex(line => 
            line.includes('flowchart') || 
            line.includes('sequenceDiagram') || 
            line.includes('stateDiagram') ||
            line.includes('classDiagram') ||
            line.includes('erDiagram') ||
            line.includes('journey') ||
            line.includes('gantt') ||
            line.includes('pie') ||
            line.includes('quadrantChart') ||
            line.includes('requirementDiagram') ||
            line.includes('gitGraph') ||
            line.includes('C4Context') ||
            line.includes('mindmap') ||
            line.includes('timeline') ||
            line.includes('sankey-beta') ||
            line.includes('xychart-beta') ||
            line.includes('block-beta')
        );
        
        if (startIndex !== -1) {
            return lines.slice(startIndex).join('\n').trim();
        }
        
        return response.trim();
    }
}