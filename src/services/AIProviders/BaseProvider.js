// Base AI Provider class
export class BaseProvider {
    constructor(name) {
        this.name = name;
        this.maxIterations = 5; // Default max iterations for error correction
    }

    /**
     * Process description and generate mermaid code with error correction
     * @param {string} description - Process description
     * @param {string} diagramType - Type of diagram to generate
     * @param {Object} options - Processing options
     * @param {number} options.maxIterations - Maximum correction iterations
     * @param {Function} options.onProgress - Progress callback
     * @returns {Promise<{code: string, iterations: number, errors: string[]}>} Result with metadata
     */
    async processWithErrorCorrection(description, diagramType, options = {}) {
        const maxIterations = options.maxIterations || this.maxIterations;
        const onProgress = options.onProgress || (() => {});
        const errors = [];
        let currentIteration = 0;
        let lastError = null;
        let currentPrompt = description;

        while (currentIteration < maxIterations) {
            currentIteration++;
            
            try {
                onProgress({
                    iteration: currentIteration,
                    maxIterations,
                    status: 'generating',
                    message: currentIteration === 1 ? 
                        'Generating diagram...' : 
                        `Correcting errors (attempt ${currentIteration}/${maxIterations})...`
                });

                // Generate mermaid code
                const mermaidCode = await this.process(currentPrompt, diagramType);
                
                // Validate the generated code
                const validation = await this.validateMermaidCode(mermaidCode, diagramType);
                
                if (validation.isValid) {
                    onProgress({
                        iteration: currentIteration,
                        maxIterations,
                        status: 'success',
                        message: `Diagram generated successfully${currentIteration > 1 ? ` after ${currentIteration} attempts` : ''}`
                    });
                    
                    return {
                        code: mermaidCode,
                        iterations: currentIteration,
                        errors: errors,
                        success: true
                    };
                }

                // Code is invalid, prepare for correction
                lastError = validation.error;
                errors.push({
                    iteration: currentIteration,
                    error: validation.error,
                    code: mermaidCode
                });

                // Create correction prompt for next iteration
                currentPrompt = this.createCorrectionPrompt(description, diagramType, mermaidCode, validation.error, currentIteration);
                
            } catch (error) {
                lastError = error.message;
                errors.push({
                    iteration: currentIteration,
                    error: error.message,
                    code: null
                });

                // Create correction prompt for next iteration
                currentPrompt = this.createCorrectionPrompt(description, diagramType, null, error.message, currentIteration);
            }

            // If this was the last iteration, break
            if (currentIteration >= maxIterations) {
                break;
            }
        }

        // All iterations failed
        onProgress({
            iteration: currentIteration,
            maxIterations,
            status: 'failed',
            message: `Failed to generate valid diagram after ${maxIterations} attempts`
        });

        return {
            code: null,
            iterations: currentIteration,
            errors: errors,
            success: false,
            lastError: lastError
        };
    }

    /**
     * Process description and generate mermaid code (to be implemented by subclasses)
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

    /**
     * Validate generated Mermaid code
     * @param {string} mermaidCode - Generated mermaid code
     * @param {string} diagramType - Expected diagram type
     * @returns {Promise<{isValid: boolean, error?: string}>}
     */
    async validateMermaidCode(mermaidCode, diagramType) {
        try {
            // Basic syntax validation
            if (!mermaidCode || mermaidCode.trim().length === 0) {
                return { isValid: false, error: 'Empty mermaid code generated' };
            }

            // Check for basic mermaid diagram type indicators
            const typeIndicators = {
                'flowchart': ['flowchart', 'graph'],
                'sequence': ['sequenceDiagram'],
                'class': ['classDiagram'],
                'state': ['stateDiagram'],
                'er': ['erDiagram'],
                'journey': ['journey'],
                'gantt': ['gantt'],
                'pie': ['pie'],
                'quadrant': ['quadrantChart'],
                'requirement': ['requirementDiagram'],
                'gitgraph': ['gitGraph'],
                'c4': ['C4Context', 'C4Container', 'C4Component', 'C4Dynamic'],
                'mindmap': ['mindmap'],
                'timeline': ['timeline'],
                'sankey': ['sankey-beta'],
                'xychart': ['xychart-beta'],
                'block': ['block-beta']
            };

            const expectedIndicators = typeIndicators[diagramType] || [];
            const hasCorrectType = expectedIndicators.some(indicator => 
                mermaidCode.toLowerCase().includes(indicator.toLowerCase())
            );

            if (!hasCorrectType && diagramType !== 'flowchart') {
                return { 
                    isValid: false, 
                    error: `Generated code does not contain expected ${diagramType} diagram indicators. Expected one of: ${expectedIndicators.join(', ')}` 
                };
            }

            // Try to validate with mermaid parser (if available in browser context)
            if (typeof window !== 'undefined' && window.mermaid) {
                try {
                    await window.mermaid.parse(mermaidCode);
                } catch (parseError) {
                    return { 
                        isValid: false, 
                        error: `Mermaid syntax error: ${parseError.message}` 
                    };
                }
            }

            // Basic syntax checks
            const lines = mermaidCode.split('\n').filter(line => line.trim());
            
            // Check for common syntax issues
            for (const line of lines) {
                // Check for unmatched brackets/parentheses
                const openBrackets = (line.match(/[\[\(]/g) || []).length;
                const closeBrackets = (line.match(/[\]\)]/g) || []).length;
                
                if (openBrackets !== closeBrackets) {
                    return {
                        isValid: false,
                        error: `Syntax error: Unmatched brackets or parentheses in line: "${line.trim()}"`
                    };
                }
            }

            return { isValid: true };
            
        } catch (error) {
            return { 
                isValid: false, 
                error: `Validation error: ${error.message}` 
            };
        }
    }

    /**
     * Create correction prompt based on previous errors
     * @param {string} originalDescription - Original process description
     * @param {string} diagramType - Diagram type
     * @param {string} failedCode - Previously generated code that failed
     * @param {string} error - Error message from validation
     * @param {number} iteration - Current iteration number
     * @returns {string} Correction prompt
     */
    createCorrectionPrompt(originalDescription, diagramType, failedCode, error, iteration) {
        let prompt = `CORRECTION ATTEMPT ${iteration}: Fix the Mermaid diagram generation.

ORIGINAL PROCESS DESCRIPTION:
${originalDescription}

TARGET DIAGRAM TYPE: ${diagramType}

PREVIOUS ERROR:
${error}`;

        if (failedCode) {
            prompt += `

FAILED CODE:
\`\`\`
${failedCode}
\`\`\``;
        }

        prompt += `

CORRECTION REQUIREMENTS:
1. Generate ONLY valid Mermaid ${diagramType} syntax
2. Fix the specific error mentioned above
3. Ensure the diagram accurately represents the original process description
4. Use proper ${diagramType} diagram conventions
5. Return ONLY the corrected Mermaid code, no explanations

IMPORTANT: 
- Start with the correct diagram type declaration (e.g., "flowchart TD", "sequenceDiagram", etc.)
- Ensure all syntax is valid and follows Mermaid standards
- Double-check bracket matching and node connections
- Keep node labels concise but descriptive

Generate the corrected Mermaid code:`;

        return prompt;
    }

    /**
     * Set maximum iterations for error correction
     * @param {number} maxIterations - Maximum iterations (1-10)
     */
    setMaxIterations(maxIterations) {
        this.maxIterations = Math.max(1, Math.min(10, maxIterations));
    }
}