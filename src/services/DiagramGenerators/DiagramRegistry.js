// Central registry for all diagram generators
export class DiagramRegistry {
    static generators = new Map();

    /**
     * Register a diagram generator
     * @param {BaseDiagramGenerator} generator - Generator instance
     */
    static register(generator) {
        if (!generator || typeof generator.generate !== 'function') {
            throw new Error('Generator must implement generate() method');
        }
        
        this.generators.set(generator.getType(), generator);
    }

    /**
     * Get generator by type
     * @param {string} type - Diagram type
     * @returns {BaseDiagramGenerator|null} Generator instance or null
     */
    static getGenerator(type) {
        return this.generators.get(type) || null;
    }

    /**
     * Generate diagram using registered generator
     * @param {string} type - Diagram type
     * @param {Array} steps - Process steps
     * @returns {string|null} Generated mermaid code or null
     */
    static generate(type, steps) {
        const generator = this.getGenerator(type);
        return generator ? generator.generate(steps) : null;
    }

    /**
     * Get all available diagram types
     * @returns {Array<string>} Array of diagram types
     */
    static getAvailableTypes() {
        return Array.from(this.generators.keys());
    }

    /**
     * Get all generators with their descriptions
     * @returns {Array<Object>} Array of {type, description} objects
     */
    static getAllGenerators() {
        return Array.from(this.generators.values()).map(gen => ({
            type: gen.getType(),
            description: gen.getDescription()
        }));
    }

    /**
     * Check if generator exists for type
     * @param {string} type - Diagram type
     * @returns {boolean} True if generator exists
     */
    static hasGenerator(type) {
        return this.generators.has(type);
    }

    /**
     * Remove generator
     * @param {string} type - Diagram type to remove
     * @returns {boolean} True if removed, false if not found
     */
    static unregister(type) {
        return this.generators.delete(type);
    }

    /**
     * Clear all generators
     */
    static clear() {
        this.generators.clear();
    }
}