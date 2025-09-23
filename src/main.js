// Main application entry point
import { AIProviderFactory } from './services/AIProviders/AIProviderFactory.js';
import { DiagramRegistry } from './services/DiagramGenerators/DiagramRegistry.js';
import { FlowchartGenerator } from './services/DiagramGenerators/FlowchartGenerator.js';
import { SequenceGenerator } from './services/DiagramGenerators/SequenceGenerator.js';
import { secureStorage } from './utils/secureStorage.js';
import { createSecurityWarning } from './components/SecurityWarning.js';
import { DiagramExporter } from './utils/exportUtils.js';

// Application state
class AppState {
    constructor() {
        this.currentProvider = 'local';
        this.currentMermaidCode = '';
        this.aiProvider = null;
        this.sessionKeys = {}; // Store session-only keys
        this.exporter = new DiagramExporter();
        this.currentDiagramType = 'flowchart';
        this.init();
    }

    init() {
        this.initializeMermaid();
        this.registerGenerators();
        this.setupSecurityComponents();
        this.setupEventListeners();
        this.loadExampleData();
        this.loadStoredKeys();
        this.switchProvider('local');
    }

    initializeMermaid() {
        mermaid.initialize({ startOnLoad: false, theme: 'default' });
    }

    registerGenerators() {
        DiagramRegistry.register(new FlowchartGenerator());
        DiagramRegistry.register(new SequenceGenerator());
        console.log('Registered generators:', DiagramRegistry.getAvailableTypes());
    }

    setupSecurityComponents() {
        // Add security warning modal to DOM
        const securityWarningDiv = document.getElementById('securityWarning');
        securityWarningDiv.innerHTML = createSecurityWarning();
    }

    setupEventListeners() {
        // Provider toggle buttons
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const provider = e.target.dataset.provider;
                this.switchProvider(provider);
            });
        });

        // Generate button
        document.getElementById('generateBtn').addEventListener('click', () => {
            this.generateDiagram();
        });

        // Copy button
        document.getElementById('copyBtn').addEventListener('click', () => {
            this.copyMermaidCode();
        });

        // Test connection buttons
        document.getElementById('testOllamaBtn').addEventListener('click', () => {
            this.testConnection('ollama');
        });

        document.getElementById('testOpenAIBtn').addEventListener('click', () => {
            this.testConnection('openai');
        });

        document.getElementById('testClaudeBtn').addEventListener('click', () => {
            this.testConnection('claude');
        });

        document.getElementById('testDeepSeekBtn').addEventListener('click', () => {
            this.testConnection('deepseek');
        });

        // API key input event listeners
        ['openai', 'claude', 'deepseek'].forEach(provider => {
            const keyInput = document.getElementById(`${provider}Key`);
            const storageRadios = document.querySelectorAll(`input[name="${provider}Storage"]`);
            
            // Save key when it changes
            keyInput.addEventListener('input', async () => {
                await this.saveApiKey(provider, keyInput.value);
            });

            // Update storage when radio changes
            storageRadios.forEach(radio => {
                radio.addEventListener('change', async () => {
                    await this.saveApiKey(provider, keyInput.value);
                });
            });
        });

        // Export dropdown toggle
        document.getElementById('exportBtn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleExportMenu();
        });

        // Close export menu when clicking outside
        document.addEventListener('click', () => {
            this.hideExportMenu();
        });

        // Export options modal tab switching
        document.querySelectorAll('.format-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchExportTab(e.target.dataset.format);
            });
        });

        // Patent friendly mode toggle
        document.getElementById('patentFriendly').addEventListener('change', (e) => {
            this.handlePatentFriendlyToggle(e.target.checked);
        });

        // Auto-inference toggle
        document.getElementById('autoInference').addEventListener('change', (e) => {
            this.handleAutoInferenceToggle(e.target.checked);
        });

        // Description text change for auto-inference (with debounce)
        let inferenceTimeout;
        document.getElementById('description').addEventListener('input', () => {
            clearTimeout(inferenceTimeout);
            inferenceTimeout = setTimeout(() => {
                this.handleDescriptionChange();
            }, 500); // 500ms debounce
        });
    }

    switchProvider(provider) {
        this.currentProvider = provider;

        // Update toggle buttons
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.provider === provider) {
                btn.classList.add('active');
            }
        });

        // Show/hide provider settings
        document.querySelectorAll('.provider-settings').forEach(settings => {
            settings.style.display = 'none';
        });

        if (provider === 'ollama') {
            document.getElementById('ollamaSettings').style.display = 'block';
        } else if (provider === 'openai') {
            document.getElementById('openaiSettings').style.display = 'block';
        } else if (provider === 'claude') {
            document.getElementById('claudeSettings').style.display = 'block';
        } else if (provider === 'deepseek') {
            document.getElementById('deepseekSettings').style.display = 'block';
        }

        // Clear status
        this.clearStatus();

        // Create provider instance
        this.createProvider();
    }

    async createProvider() {
        try {
            const config = await this.getProviderConfig(this.currentProvider);
            this.aiProvider = AIProviderFactory.create(this.currentProvider, config);
        } catch (error) {
            this.showStatus(`Error creating provider: ${error.message}`, 'error');
        }
    }

    async testConnection(providerType) {
        try {
            const config = await this.getProviderConfig(providerType);
            const provider = AIProviderFactory.create(providerType, config);
            
            this.showStatus('Testing connection...', 'loading');
            const result = await provider.testConnection();
            
            this.showStatus(result.message, result.success ? 'success' : 'error');
        } catch (error) {
            this.showStatus(`Connection test failed: ${error.message}`, 'error');
        }
    }

    async getProviderConfig(providerType) {
        if (providerType === 'ollama') {
            return {
                url: document.getElementById('ollamaUrl').value,
                model: document.getElementById('ollamaModel').value
            };
        } else if (providerType === 'openai') {
            return {
                apiKey: await this.getApiKey('openai'),
                model: document.getElementById('openaiModel').value
            };
        } else if (providerType === 'claude') {
            return {
                apiKey: await this.getApiKey('claude'),
                model: document.getElementById('claudeModel').value
            };
        } else if (providerType === 'deepseek') {
            return {
                apiKey: await this.getApiKey('deepseek'),
                model: document.getElementById('deepseekModel').value
            };
        }
        return {};
    }

    async generateDiagram() {
        const description = document.getElementById('description').value.trim();
        const diagramType = document.getElementById('diagramType').value;
        const generateBtn = document.getElementById('generateBtn');

        if (!description) {
            alert('Please enter a process description');
            return;
        }

        generateBtn.disabled = true;
        generateBtn.textContent = 'Generating...';

        try {
            // Recreate provider with current settings
            await this.createProvider();
            
            if (!this.aiProvider) {
                throw new Error('Failed to create AI provider');
            }

            // Use error correction loop for AI providers, fallback to simple process for local
            let result;
            if (this.currentProvider === 'local') {
                // Local provider doesn't need error correction
                this.showStatus('Processing with local parser...', 'loading');
                const mermaidCode = await this.aiProvider.process(description, diagramType);
                result = {
                    code: mermaidCode,
                    iterations: 1,
                    errors: [],
                    success: true
                };
            } else {
                // Get max iterations from UI
                const maxIterations = parseInt(document.getElementById('maxIterations').value) || 5;
                
                // Use error correction for AI providers
                result = await this.aiProvider.processWithErrorCorrection(description, diagramType, {
                    maxIterations: maxIterations,
                    onProgress: (progress) => {
                        // Update UI with progress
                        this.showStatus(progress.message, 
                            progress.status === 'failed' ? 'error' : 'loading'
                        );
                        
                        // Update button text with iteration info
                        if (progress.iteration > 1) {
                            generateBtn.textContent = `Generating... (${progress.iteration}/${progress.maxIterations})`;
                        }
                    }
                });
            }

            if (result.success) {
                this.currentMermaidCode = result.code;

                // Display code
                document.getElementById('codeOutput').textContent = result.code;
                document.getElementById('codeOutput').style.display = 'block';

                // Render diagram
                await this.renderDiagram(result.code);

                // Show success message with iteration info
                const iterationInfo = result.iterations > 1 ? ` (after ${result.iterations} attempts)` : '';
                this.showStatus(`✅ Diagram generated successfully${iterationInfo}!`, 'success');

                // Log error correction details if any
                if (result.errors.length > 0) {
                    console.log('Error correction details:', result.errors);
                }
            } else {
                // All iterations failed
                const lastError = result.lastError || 'Unknown error';
                throw new Error(`Failed to generate valid diagram after ${result.iterations} attempts. Last error: ${lastError}`);
            }

        } catch (error) {
            console.error('Error generating diagram:', error);
            this.showStatus(`❌ Error: ${error.message}`, 'error');
            document.getElementById('diagramContainer').innerHTML = 
                `<div style="color: red;">Error: ${error.message}</div>`;
        } finally {
            generateBtn.disabled = false;
            generateBtn.textContent = 'Generate Diagram';
        }
    }

    async renderDiagram(mermaidCode) {
        const diagramContainer = document.getElementById('diagramContainer');
        diagramContainer.innerHTML = '';

        try {
            const { svg } = await mermaid.render('generatedDiagram', mermaidCode);
            diagramContainer.innerHTML = svg;
        } catch (error) {
            throw new Error(`Mermaid rendering failed: ${error.message}`);
        }
    }

    copyMermaidCode() {
        if (!this.currentMermaidCode) {
            alert('Generate a diagram first');
            return;
        }

        navigator.clipboard.writeText(this.currentMermaidCode).then(() => {
            const btn = document.getElementById('copyBtn');
            const originalText = btn.textContent;
            btn.textContent = 'Copied!';
            btn.style.background = '#38a169';

            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.background = '#48bb78';
            }, 2000);
        });
    }

    showStatus(message, type = 'loading') {
        const statusDiv = document.getElementById('statusMessage');
        statusDiv.innerHTML = `<div class="status ${type}">${message}</div>`;
    }

    clearStatus() {
        document.getElementById('statusMessage').innerHTML = '';
    }

    loadExampleData() {
        const exampleText = `This mermaid diagram represents Figure 16 showing:

Complete circulation loop: From reservoir (700) through pump (800) to nozzles and back via catcher (500)
Key conditioning components:
Bubble Trap (1100) with gas vent
Pulse Damper (1300) for flow stabilization
Filter (1400) with bypass/differential pressure monitoring
Dual Flow Meters (1200-1, 1200-2) for each jet
Flow splitting: Shows how the single flow path splits to feed both nozzles independently
Control connections: Dashed lines show flow meter signals to Control Unit (400) and control signals back to pump
Component details: Each box includes the reference numeral and key characteristics (e.g., "5-50 μm" for filter, "Ultrasonic" for flow meters)
Context elements: Vacuum chamber environment and laser beam interaction point
The color coding helps distinguish component types:

Blue: Reservoir/tanks
Orange: Pump
Purple: Filter
Green: Flow meters
Red/Pink: Nozzles and catcher
Gray: Other components`;
        document.getElementById('description').value = exampleText;
    }

    // Security-related methods
    async loadStoredKeys() {
        const providers = ['openai', 'claude', 'deepseek'];
        for (const provider of providers) {
            const storedKey = await secureStorage.getApiKey(provider);
            if (storedKey) {
                document.getElementById(`${provider}Key`).value = storedKey;
                // Mark as persistent storage
                const persistentRadio = document.querySelector(`input[name="${provider}Storage"][value="persistent"]`);
                if (persistentRadio) persistentRadio.checked = true;
                this.updateKeyStatus(provider, 'stored');
            }
        }
    }

    async saveApiKey(provider, key) {
        const storageMode = document.querySelector(`input[name="${provider}Storage"]:checked`)?.value || 'session';
        
        if (storageMode === 'persistent') {
            const success = await secureStorage.storeApiKey(provider, key);
            this.updateKeyStatus(provider, success ? 'stored' : 'error');
        } else {
            // Session-only storage
            this.sessionKeys[provider] = key;
            this.updateKeyStatus(provider, 'session');
        }
    }

    async getApiKey(provider) {
        // Try session storage first
        if (this.sessionKeys[provider]) {
            return this.sessionKeys[provider];
        }
        
        // Then try encrypted storage
        const storedKey = await secureStorage.getApiKey(provider);
        return storedKey || '';
    }

    updateKeyStatus(provider, status) {
        const statusDiv = document.getElementById(`${provider}KeyStatus`);
        if (!statusDiv) return;

        statusDiv.className = `key-status ${status}`;
        
        switch (status) {
            case 'stored':
                statusDiv.innerHTML = '🔒 Encrypted & stored (24h)';
                break;
            case 'session':
                statusDiv.innerHTML = '🔓 Session only';
                break;
            case 'error':
                statusDiv.innerHTML = '❌ Storage failed';
                break;
            default:
                statusDiv.innerHTML = '';
        }
    }

    toggleKeyVisibility(inputId) {
        const input = document.getElementById(inputId);
        const toggle = input.nextElementSibling;
        
        if (input.type === 'password') {
            input.type = 'text';
            toggle.textContent = '🙈';
        } else {
            input.type = 'password';
            toggle.textContent = '👁️';
        }
    }

    toggleSecurityWarning() {
        const warning = document.querySelector('.security-warning');
        if (warning.style.display === 'none' || !warning.style.display) {
            warning.style.display = 'flex';
        } else {
            warning.style.display = 'none';
        }
    }

    async clearAllApiKeys() {
        if (!confirm('Clear all stored API keys? This cannot be undone.')) {
            return;
        }

        // Clear encrypted storage
        secureStorage.clearAllKeys();
        
        // Clear session storage
        this.sessionKeys = {};
        
        // Clear form inputs
        const keyInputs = ['openaiKey', 'claudeKey', 'deepseekKey'];
        keyInputs.forEach(id => {
            const input = document.getElementById(id);
            if (input) input.value = '';
        });

        // Reset storage options to session-only
        const storageRadios = document.querySelectorAll('input[name*="Storage"][value="session"]');
        storageRadios.forEach(radio => radio.checked = true);

        // Clear status indicators
        ['openai', 'claude', 'deepseek'].forEach(provider => {
            this.updateKeyStatus(provider, '');
        });

        this.showStatus('🗑️ All API keys cleared successfully', 'success');
    }

    // Export functionality methods
    toggleExportMenu() {
        const menu = document.getElementById('exportMenu');
        menu.classList.toggle('show');
    }

    hideExportMenu() {
        const menu = document.getElementById('exportMenu');
        menu.classList.remove('show');
    }

    async exportDiagram(format) {
        this.hideExportMenu();
        
        console.log(`🔧 Starting ${format} export process...`);
        
        // Check if diagram exists
        const diagramContainer = document.getElementById('diagramContainer');
        const svgElement = diagramContainer.querySelector('svg');
        
        console.log('Diagram container:', diagramContainer);
        console.log('SVG element found:', svgElement);
        
        if (!svgElement) {
            console.error('No SVG element found for export');
            this.showStatus('❌ Please generate a diagram first', 'error');
            return;
        }

        try {
            // Get current diagram type from dropdown
            this.currentDiagramType = document.getElementById('diagramType').value;
            console.log('Diagram type:', this.currentDiagramType);
            
            // Check if patent friendly mode is enabled
            const patentFriendly = document.getElementById('patentFriendly').checked;
            let options = {};
            
            if (patentFriendly) {
                options = this.applyPatentFriendlyOptions({}, format);
                console.log('Patent friendly options applied:', options);
            }
            
            this.showStatus(`📥 Exporting ${format.toUpperCase()}...`, 'loading');

            // Generate filename with timestamp
            const filename = this.generateExportFilename(format);
            console.log('Generated filename:', filename);

            if (format === 'png') {
                console.log('Calling exportAsPNG...');
                await this.exporter.exportAsPNG(this.currentDiagramType, { ...options, filename });
            } else if (format === 'pdf') {
                console.log('Calling exportAsPDF...');
                await this.exporter.exportAsPDF(this.currentDiagramType, { ...options, filename });
            }

            console.log(`${format} export completed successfully`);
            this.showStatus(`✅ ${format.toUpperCase()} exported successfully!`, 'success');

        } catch (error) {
            console.error('Export failed with error:', error);
            console.error('Error stack:', error.stack);
            this.showStatus(`❌ Export failed: ${error.message}`, 'error');
        }
    }

    showExportOptions() {
        this.hideExportMenu();
        const modal = document.getElementById('exportOptionsModal');
        modal.style.display = 'flex';
    }

    hideExportOptions() {
        const modal = document.getElementById('exportOptionsModal');
        modal.style.display = 'none';
    }

    switchExportTab(format) {
        // Update tab active state
        document.querySelectorAll('.format-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-format="${format}"]`).classList.add('active');

        // Show/hide options
        document.querySelectorAll('.format-options').forEach(options => {
            options.style.display = 'none';
        });
        document.getElementById(`${format}Options`).style.display = 'grid';
    }

    async exportWithOptions() {
        // Get active tab
        const activeTab = document.querySelector('.format-tab.active');
        const format = activeTab.dataset.format;

        // Get options from form
        let options = {};
        if (format === 'png') {
            options = {
                scale: parseFloat(document.getElementById('pngScale').value),
                backgroundColor: document.getElementById('pngBackground').value,
                quality: parseFloat(document.getElementById('pngQuality').value)
            };
        } else if (format === 'pdf') {
            options = {
                format: document.getElementById('pdfFormat').value,
                orientation: document.getElementById('pdfOrientation').value,
                margin: parseInt(document.getElementById('pdfMargin').value),
                backgroundColor: document.getElementById('pdfBackground').value
            };
        }

        // Apply patent friendly settings if enabled
        const patentFriendly = document.getElementById('patentFriendly').checked;
        if (patentFriendly) {
            options = this.applyPatentFriendlyOptions(options, format);
        }

        // Hide modal
        this.hideExportOptions();

        // Check if diagram exists
        const diagramContainer = document.getElementById('diagramContainer');
        const svgElement = diagramContainer.querySelector('svg');
        
        if (!svgElement) {
            this.showStatus('❌ Please generate a diagram first', 'error');
            return;
        }

        try {
            this.currentDiagramType = document.getElementById('diagramType').value;
            this.showStatus(`📥 Exporting ${format.toUpperCase()} with custom options...`, 'loading');

            // Generate filename with timestamp
            const filename = this.generateExportFilename(format);
            console.log('Generated filename for custom export:', filename);

            if (format === 'png') {
                await this.exporter.exportAsPNG(this.currentDiagramType, { ...options, filename });
            } else if (format === 'pdf') {
                await this.exporter.exportAsPDF(this.currentDiagramType, { ...options, filename });
            }

            this.showStatus(`✅ ${format.toUpperCase()} exported successfully!`, 'success');

        } catch (error) {
            console.error('Export with options failed:', error);
            this.showStatus(`❌ Export failed: ${error.message}`, 'error');
        }
    }

    handlePatentFriendlyToggle(isEnabled) {
        console.log('Patent friendly mode:', isEnabled ? 'enabled' : 'disabled');
        
        if (isEnabled) {
            // Auto-optimize for patent documents - prefer portrait A4
            const pdfOrientationSelect = document.getElementById('pdfOrientation');
            const pdfFormatSelect = document.getElementById('pdfFormat');
            
            if (pdfFormatSelect) {
                pdfFormatSelect.value = 'A4';
            }
            if (pdfOrientationSelect) {
                pdfOrientationSelect.value = 'portrait';
            }
            
            this.showStatus('📄 Patent friendly mode enabled - optimizing for A4 paper', 'success');
        }
    }

    applyPatentFriendlyOptions(options, format) {
        if (format === 'pdf') {
            // For PDF exports, use patent-friendly settings
            const diagramContainer = document.getElementById('diagramContainer');
            const svgElement = diagramContainer.querySelector('svg');
            
            if (svgElement) {
                const aspectRatio = this.calculateAspectRatio(svgElement);
                
                // A4 dimensions: Portrait 210×297mm, Landscape 297×210mm
                // Portrait A4 aspect ratio: 210/297 ≈ 0.707
                // Landscape A4 aspect ratio: 297/210 ≈ 1.414
                
                const portraitRatio = 210 / 297; // ~0.707
                const landscapeRatio = 297 / 210; // ~1.414
                
                // Determine best orientation based on diagram aspect ratio
                let orientation;
                if (aspectRatio <= 1.0) {
                    // Taller or square diagrams work better in portrait
                    orientation = 'portrait';
                } else if (aspectRatio >= 1.5) {
                    // Very wide diagrams need landscape
                    orientation = 'landscape';
                } else {
                    // Medium aspect ratios: prefer portrait but check fit
                    const portraitFit = aspectRatio / portraitRatio;
                    const landscapeFit = aspectRatio / landscapeRatio;
                    
                    // Choose orientation that requires less scaling
                    orientation = portraitFit <= landscapeFit ? 'portrait' : 'landscape';
                }
                
                return {
                    ...options,
                    format: 'A4',
                    orientation: orientation,
                    margin: 20, // Standard margin for patent documents
                    backgroundColor: '#ffffff', // White background for patents
                    patentFriendly: true // Flag for patent-friendly styling
                };
            }
        } else if (format === 'png') {
            // For PNG, ensure high quality for patent documentation
            return {
                ...options,
                scale: Math.max(options.scale || 2, 2), // Minimum 2x scale
                quality: 1.0, // Maximum quality
                backgroundColor: options.backgroundColor || '#ffffff',
                patentFriendly: true // Flag for patent-friendly styling
            };
        }
        
        return options;
    }

    calculateAspectRatio(svgElement) {
        const svgRect = svgElement.getBoundingClientRect();
        let width = svgRect.width;
        let height = svgRect.height;
        
        // Fallback to viewBox if getBoundingClientRect returns 0
        if (width === 0 || height === 0) {
            const viewBox = svgElement.getAttribute('viewBox');
            if (viewBox) {
                const [, , w, h] = viewBox.split(' ').map(Number);
                width = w;
                height = h;
            } else {
                width = parseInt(svgElement.getAttribute('width')) || 800;
                height = parseInt(svgElement.getAttribute('height')) || 600;
            }
        }
        
        return width / height;
    }

    handleAutoInferenceToggle(isEnabled) {
        console.log('Auto-inference mode:', isEnabled ? 'enabled' : 'disabled');
        
        const diagramTypeSelect = document.getElementById('diagramType');
        
        if (isEnabled) {
            // Disable dropdown and infer type from description
            diagramTypeSelect.disabled = true;
            this.inferChartTypeFromDescription();
            this.showStatus('🧠 Auto-detection enabled - diagram type will be inferred from description', 'success');
        } else {
            // Enable dropdown
            diagramTypeSelect.disabled = false;
            this.clearStatus();
        }
    }

    handleDescriptionChange() {
        // Only auto-infer if the toggle is enabled
        const autoInferenceEnabled = document.getElementById('autoInference').checked;
        if (autoInferenceEnabled) {
            this.inferChartTypeFromDescription();
        }
    }

    inferChartTypeFromDescription() {
        const description = document.getElementById('description').value.toLowerCase();
        const diagramTypeSelect = document.getElementById('diagramType');
        
        if (!description.trim()) {
            return;
        }

        const inferredType = this.detectChartType(description);
        
        if (inferredType && inferredType !== diagramTypeSelect.value) {
            diagramTypeSelect.value = inferredType;
            console.log(`Auto-inferred diagram type: ${inferredType}`);
            
            // Show brief status update
            const typeLabel = diagramTypeSelect.selectedOptions[0].textContent.split(' - ')[0];
            this.showStatus(`🎯 Detected: ${typeLabel}`, 'success');
            
            // Clear status after 2 seconds
            setTimeout(() => {
                if (document.getElementById('autoInference').checked) {
                    this.showStatus('🧠 Auto-detection active', 'loading');
                }
            }, 2000);
        }
    }

    detectChartType(description) {
        // Define keywords and patterns for each chart type
        const patterns = {
            sequence: [
                /\b(actor|participant|user|system|client|server)\b.*\b(interact|communicate|call|request|response|message|send|receive)\b/,
                /\b(sequence|interaction|communication|api call|request.*response|message flow)\b/,
                /\bover time\b.*\b(interaction|communication)\b/
            ],
            flowchart: [
                /\b(process|workflow|flow|step|decision|branch|if.*then|condition)\b/,
                /\b(start|begin|end|finish|complete|next|then|follow|proceed)\b/,
                /\b(flowchart|process flow|workflow|decision tree|algorithm)\b/
            ],
            class: [
                /\b(class|object|inheritance|extend|implement|method|property|attribute)\b/,
                /\b(oop|object.*oriented|class diagram|uml)\b/,
                /\b(relationship|association|composition|aggregation)\b/
            ],
            state: [
                /\b(state|status|condition|mode|phase|transition|change)\b/,
                /\b(from.*to|becomes|transitions|switches|state machine)\b/,
                /\b(idle|active|pending|processing|completed|failed)\b/
            ],
            er: [
                /\b(entity|table|database|relation|foreign key|primary key|column|field)\b/,
                /\b(erd|entity relationship|database design|schema|sql)\b/,
                /\b(one.*many|many.*many|one.*one|relationship|association)\b/
            ],
            gantt: [
                /\b(project|timeline|schedule|task|milestone|deadline|duration)\b/,
                /\b(gantt|project management|planning|roadmap)\b/,
                /\b(start.*date|end.*date|dependency|critical path)\b/
            ],
            pie: [
                /\b(percentage|proportion|share|distribution|breakdown|part of)\b/,
                /\b(pie chart|pie|percent|ratio|fraction)\b/,
                /\b(\d+%|\d+\s*percent|portion|segment)\b/
            ],
            timeline: [
                /\b(chronolog|history|events over time|timeline|sequence of events)\b/,
                /\b(year|date|time|period|era|age|when|before|after)\b/,
                /\b(historical|evolution|development over time)\b/
            ],
            journey: [
                /\b(user journey|customer journey|experience|touch.*point|interaction)\b/,
                /\b(user.*experience|ux|customer.*experience|journey map)\b/,
                /\b(persona|user.*story|customer.*story)\b/
            ],
            mindmap: [
                /\b(mind map|concept map|brainstorm|ideas|thoughts|central.*idea)\b/,
                /\b(hierarchy|branch|sub.*topic|main.*idea|organize.*thoughts)\b/,
                /\b(creative|thinking|planning|structure.*ideas)\b/
            ],
            gitgraph: [
                /\b(git|branch|merge|commit|pull.*request|repository|version.*control)\b/,
                /\b(feature.*branch|main.*branch|develop|release)\b/,
                /\b(git.*flow|branching.*strategy|version.*history)\b/
            ],
            quadrant: [
                /\b(quadrant|matrix|2x2|four.*quadrant|grid)\b/,
                /\b(priority.*matrix|eisenhower|important.*urgent)\b/,
                /\b(high.*low|important.*unimportant|urgent.*not.*urgent)\b/
            ],
            sankey: [
                /\b(flow|stream|movement|transfer|allocation)\b.*\b(quantity|amount|volume)\b/,
                /\b(sankey|flow.*diagram|energy.*flow|resource.*flow)\b/,
                /\b(from.*to.*with.*quantity|flow.*between)\b/
            ],
            c4: [
                /\b(software.*architecture|system.*architecture|component|container)\b/,
                /\b(c4.*model|context.*diagram|system.*context)\b/,
                /\b(microservice|service|system.*boundary|architectural)\b/
            ],
            block: [
                /\b(block.*diagram|system.*component|component.*diagram)\b/,
                /\b(hardware|circuit|system.*design|block)\b/,
                /\b(component.*connection|system.*overview)\b/
            ],
            requirement: [
                /\b(requirement|functional.*requirement|non.*functional)\b/,
                /\b(specification|criteria|constraint|acceptance.*criteria)\b/,
                /\b(shall|must|should|requirement.*diagram)\b/
            ],
            xychart: [
                /\b(x.*y|scatter.*plot|correlation|chart|graph|plot)\b/,
                /\b(data.*point|coordinate|axis|regression|trend)\b/,
                /\b(relationship.*between|compare.*variable)\b/
            ]
        };

        // Score each chart type based on pattern matches
        const scores = {};
        
        for (const [chartType, typePatterns] of Object.entries(patterns)) {
            scores[chartType] = 0;
            
            for (const pattern of typePatterns) {
                if (pattern.test(description)) {
                    scores[chartType] += 1;
                    
                    // Bonus points for exact matches
                    if (description.includes(chartType)) {
                        scores[chartType] += 2;
                    }
                }
            }
        }

        // Find the chart type with the highest score
        let maxScore = 0;
        let bestMatch = 'flowchart'; // default fallback
        
        for (const [chartType, score] of Object.entries(scores)) {
            if (score > maxScore) {
                maxScore = score;
                bestMatch = chartType;
            }
        }

        // Only return a match if we have reasonable confidence (score > 0)
        return maxScore > 0 ? bestMatch : 'flowchart';
    }

    generateExportFilename(format) {
        const description = document.getElementById('description').value;
        const diagramType = document.getElementById('diagramType').value;
        
        // Generate descriptive name from content
        const descriptiveName = this.extractDescriptiveName(description, diagramType);
        
        // Generate timestamp
        const timestamp = this.formatTimestamp();
        
        // Combine parts
        return `${descriptiveName}_${timestamp}.${format}`;
    }

    extractDescriptiveName(description, diagramType) {
        // Handle empty description
        if (!description || !description.trim()) {
            return diagramType;
        }

        // Clean and extract meaningful words from description
        const text = description.toLowerCase()
            .replace(/[^\w\s-]/g, ' ') // Remove special chars except hyphens
            .replace(/\s+/g, ' ') // Normalize spaces
            .trim();

        // Extract key phrases and important words
        const importantWords = this.extractKeyWords(text, diagramType);
        
        if (importantWords.length > 0) {
            // Use up to 3 key words, join with hyphens
            return importantWords.slice(0, 3).join('-');
        }
        
        // Fallback to diagram type
        return diagramType;
    }

    extractKeyWords(text, diagramType) {
        // Common stop words to exclude
        const stopWords = new Set([
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as',
            'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
            'would', 'could', 'should', 'may', 'might', 'can', 'must', 'shall', 'this', 'that', 'these', 'those',
            'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his',
            'its', 'our', 'their', 'diagram', 'chart', 'show', 'shows', 'showing', 'represents', 'represent'
        ]);

        // Domain-specific keywords that are important
        const importantTerms = new Set([
            'system', 'process', 'workflow', 'user', 'data', 'api', 'service', 'component', 'class', 'entity',
            'database', 'table', 'relationship', 'flow', 'sequence', 'timeline', 'project', 'task', 'state',
            'journey', 'experience', 'architecture', 'design', 'model', 'structure', 'hierarchy', 'network',
            'circulation', 'loop', 'pump', 'reservoir', 'nozzle', 'filter', 'meter', 'pressure', 'control',
            'management', 'planning', 'development', 'analysis', 'monitoring', 'interface', 'interaction'
        ]);

        const words = text.split(/\s+/)
            .map(word => word.trim())
            .filter(word => word.length > 2) // Minimum 3 characters
            .filter(word => !stopWords.has(word))
            .filter(word => /^[a-zA-Z0-9-]+$/.test(word)); // Only alphanumeric and hyphens

        // Prioritize important terms, then use frequency
        const wordFreq = {};
        const keyWords = [];

        // First, add important terms that appear in the text
        words.forEach(word => {
            if (importantTerms.has(word) && !keyWords.includes(word)) {
                keyWords.push(word);
            }
            wordFreq[word] = (wordFreq[word] || 0) + 1;
        });

        // Add most frequent words that aren't already included
        const sortedWords = Object.entries(wordFreq)
            .sort(([,a], [,b]) => b - a) // Sort by frequency descending
            .map(([word]) => word)
            .filter(word => !keyWords.includes(word));

        // Combine important terms with frequent words
        return [...keyWords, ...sortedWords].slice(0, 5);
    }

    formatTimestamp() {
        const now = new Date();
        
        // Format: YYYY-MM-DD_HH-MM-SS
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        
        return `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new AppState();
});