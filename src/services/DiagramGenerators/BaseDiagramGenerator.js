// Base diagram generator class
export class BaseDiagramGenerator {
    constructor(type, description) {
        this.type = type;
        this.description = description;
    }

    /**
     * Generate mermaid diagram code from parsed steps
     * @param {Array} steps - Parsed process steps
     * @returns {string} Mermaid diagram code
     */
    generate(steps) {
        throw new Error('generate() method must be implemented by subclass');
    }

    /**
     * Validate input steps for this diagram type
     * @param {Array} steps - Process steps to validate
     * @returns {boolean} True if valid
     */
    validate(steps) {
        return Array.isArray(steps) && steps.length > 0;
    }

    /**
     * Get diagram type
     * @returns {string} Diagram type
     */
    getType() {
        return this.type;
    }

    /**
     * Get diagram description
     * @returns {string} Diagram description
     */
    getDescription() {
        return this.description;
    }

    /**
     * Clean text for use in mermaid diagrams
     * @param {string} text - Text to clean
     * @returns {string} Cleaned text
     */
    cleanText(text) {
        return text.replace(/[^\w\s\-_]/g, '').trim();
    }

    /**
     * Generate safe node ID
     * @param {string} prefix - ID prefix
     * @param {number} index - Node index
     * @returns {string} Safe node ID
     */
    generateNodeId(prefix = 'node', index = 0) {
        return `${prefix}${index}`;
    }
}