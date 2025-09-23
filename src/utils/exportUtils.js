/**
 * Export utilities for saving diagrams as PNG and PDF
 */

export class DiagramExporter {
    constructor() {
        this.defaultOptions = {
            png: {
                scale: 2,
                backgroundColor: '#ffffff',
                quality: 1.0
            },
            pdf: {
                format: 'A4',
                orientation: 'landscape',
                margin: 20,
                backgroundColor: '#ffffff'
            }
        };
    }

    /**
     * Export diagram as PNG
     * @param {string} diagramType - Type of diagram
     * @param {Object} options - Export options
     */
    async exportAsPNG(diagramType = 'diagram', options = {}) {
        const opts = { ...this.defaultOptions.png, ...options };
        
        console.log('Starting PNG export with options:', opts);
        
        try {
            // Get the SVG element from the diagram container
            const diagramContainer = document.getElementById('diagramContainer');
            const svgElement = diagramContainer.querySelector('svg');
            
            console.log('Diagram container:', diagramContainer);
            console.log('SVG element found:', svgElement);
            
            if (!svgElement) {
                throw new Error('No diagram found to export. Please generate a diagram first.');
            }

            // Get SVG dimensions more reliably
            const svgRect = svgElement.getBoundingClientRect();
            let svgWidth = svgRect.width;
            let svgHeight = svgRect.height;
            
            // Fallback to viewBox or explicit dimensions
            if (svgWidth === 0 || svgHeight === 0) {
                const viewBox = svgElement.getAttribute('viewBox');
                if (viewBox) {
                    const [, , w, h] = viewBox.split(' ').map(Number);
                    svgWidth = w;
                    svgHeight = h;
                } else {
                    svgWidth = parseInt(svgElement.getAttribute('width')) || 800;
                    svgHeight = parseInt(svgElement.getAttribute('height')) || 600;
                }
            }
            
            const width = Math.max(svgWidth, 400) * opts.scale;
            const height = Math.max(svgHeight, 300) * opts.scale;
            
            console.log('Export dimensions:', { width, height, scale: opts.scale });

            // Create a more robust SVG clone
            const svgClone = svgElement.cloneNode(true);
            svgClone.setAttribute('width', width);
            svgClone.setAttribute('height', height);
            svgClone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            svgClone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
            
            // Apply patent-friendly styling if enabled
            if (opts.patentFriendly) {
                this.applyPatentFriendlyStyling(svgClone);
            }
            
            // Ensure all styles are inline
            this.inlineStyles(svgClone);
            
            // Add background if specified
            if (opts.backgroundColor && opts.backgroundColor !== 'transparent') {
                const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
                rect.setAttribute('width', '100%');
                rect.setAttribute('height', '100%');
                rect.setAttribute('fill', opts.backgroundColor);
                svgClone.insertBefore(rect, svgClone.firstChild);
            }

            // Convert SVG to data URL
            const svgData = new XMLSerializer().serializeToString(svgClone);
            console.log('SVG data length:', svgData.length);
            console.log('SVG markup (first 200 chars):', svgData.substring(0, 200));
            
            // Use data URL with proper encoding
            const svgDataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgData);

            // Create canvas and draw SVG
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = width;
            canvas.height = height;
            
            // Enable image smoothing for better quality
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            // Create image and draw to canvas
            const img = new Image();
            // Don't set crossOrigin for data URLs to avoid security errors
            
            return new Promise((resolve, reject) => {
                const timeout = setTimeout(() => {
                    reject(new Error('PNG export timeout'));
                }, 10000);
                
                img.onload = () => {
                    clearTimeout(timeout);
                    console.log('Image loaded successfully, natural size:', img.naturalWidth, 'x', img.naturalHeight);
                    
                    // Fill background if specified
                    if (opts.backgroundColor && opts.backgroundColor !== 'transparent') {
                        ctx.fillStyle = opts.backgroundColor;
                        ctx.fillRect(0, 0, width, height);
                    }
                    
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    // Convert to PNG and download
                    try {
                        canvas.toBlob((blob) => {
                            if (blob) {
                                console.log('PNG blob created, size:', blob.size);
                                const filename = opts.filename || `${diagramType}-diagram.png`;
                                this.downloadBlob(blob, filename);
                                resolve(true);
                            } else {
                                reject(new Error('Failed to create PNG blob'));
                            }
                        }, 'image/png', opts.quality);
                    } catch (blobError) {
                        console.error('toBlob failed:', blobError);
                        reject(new Error('Canvas toBlob failed: ' + blobError.message));
                    }
                };
                
                img.onerror = (error) => {
                    clearTimeout(timeout);
                    console.error('Image load error:', error);
                    console.error('SVG data URL length:', svgDataUrl.length);
                    console.error('SVG data URL start:', svgDataUrl.substring(0, 100));
                    reject(new Error('Failed to load SVG for PNG conversion'));
                };
                
                console.log('Setting image source...');
                img.src = svgDataUrl;
            });

        } catch (error) {
            console.error('PNG export error:', error);
            throw new Error(`PNG export failed: ${error.message}`);
        }
    }

    /**
     * Export diagram as PDF
     * @param {string} diagramType - Type of diagram
     * @param {Object} options - Export options
     */
    async exportAsPDF(diagramType = 'diagram', options = {}) {
        const opts = { ...this.defaultOptions.pdf, ...options };
        
        console.log('Starting PDF export with options:', opts);
        
        try {
            // Dynamic import of jsPDF to avoid loading unless needed
            console.log('Loading jsPDF library for PDF export...');
            const { jsPDF } = await this.loadJsPDF();
            console.log('jsPDF loaded successfully:', typeof jsPDF);
            
            // Get the SVG element
            const diagramContainer = document.getElementById('diagramContainer');
            const svgElement = diagramContainer.querySelector('svg');
            
            if (!svgElement) {
                throw new Error('No diagram found to export. Please generate a diagram first.');
            }

            // Create PDF document
            const pdf = new jsPDF({
                orientation: opts.orientation,
                unit: 'mm',
                format: opts.format
            });

            // Get PDF dimensions
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const contentWidth = pageWidth - (opts.margin * 2);
            const contentHeight = pageHeight - (opts.margin * 2);

            // Get SVG dimensions
            const svgRect = svgElement.getBoundingClientRect();
            const svgWidth = svgRect.width;
            const svgHeight = svgRect.height;

            // Calculate scaling to fit page
            const scaleX = contentWidth / (svgWidth * 0.264583); // Convert px to mm
            const scaleY = contentHeight / (svgHeight * 0.264583);
            const scale = Math.min(scaleX, scaleY, 1); // Don't scale up

            const finalWidth = svgWidth * 0.264583 * scale;
            const finalHeight = svgHeight * 0.264583 * scale;

            // Center the diagram
            const x = opts.margin + (contentWidth - finalWidth) / 2;
            const y = opts.margin + (contentHeight - finalHeight) / 2;

            // Add background if specified
            if (opts.backgroundColor && opts.backgroundColor !== 'transparent') {
                pdf.setFillColor(opts.backgroundColor);
                pdf.rect(x, y, finalWidth, finalHeight, 'F');
            }

            // Apply patent-friendly styling if enabled
            let svgForPdf = svgElement;
            if (opts.patentFriendly) {
                svgForPdf = svgElement.cloneNode(true);
                this.applyPatentFriendlyStyling(svgForPdf);
            }

            // Add SVG directly to PDF as vector graphics
            await this.addSvgToPdf(pdf, svgForPdf, x, y, finalWidth, finalHeight);

            // Add title
            pdf.setFontSize(16);
            pdf.setTextColor(40, 40, 40);
            pdf.text(`${diagramType.charAt(0).toUpperCase() + diagramType.slice(1)} Diagram`, 
                opts.margin, opts.margin - 5);

            // Add timestamp
            pdf.setFontSize(8);
            pdf.setTextColor(120, 120, 120);
            const timestamp = new Date().toLocaleString();
            pdf.text(`Generated on ${timestamp}`, 
                pageWidth - opts.margin - 50, opts.margin - 5);

            // Save PDF
            const filename = opts.filename || `${diagramType}-diagram.pdf`;
            pdf.save(filename);
            
            return true;

        } catch (error) {
            console.error('PDF export error details:', error);
            
            if (error.message.includes('jsPDF')) {
                throw new Error(`PDF library loading failed: ${error.message}. Please check your internet connection and try again.`);
            } else if (error.message.includes('diagram')) {
                throw new Error(`No diagram to export: ${error.message}`);
            } else {
                throw new Error(`PDF export failed: ${error.message}`);
            }
        }
    }

    /**
     * Convert SVG to PNG data URL
     * @param {SVGElement} svgElement - SVG element to convert
     * @param {Object} options - Conversion options
     */
    async svgToPngDataUrl(svgElement, options = {}) {
        const opts = { scale: 2, backgroundColor: 'transparent', ...options };
        
        return new Promise((resolve, reject) => {
            // Create canvas
            const svgRect = svgElement.getBoundingClientRect();
            const width = svgRect.width * opts.scale;
            const height = svgRect.height * opts.scale;
            
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = width;
            canvas.height = height;

            // Clone and prepare SVG
            const svgClone = svgElement.cloneNode(true);
            svgClone.setAttribute('width', width);
            svgClone.setAttribute('height', height);

            const svgData = new XMLSerializer().serializeToString(svgClone);
            const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
            const svgUrl = URL.createObjectURL(svgBlob);

            const img = new Image();
            img.onload = () => {
                // Fill background
                if (opts.backgroundColor !== 'transparent') {
                    ctx.fillStyle = opts.backgroundColor;
                    ctx.fillRect(0, 0, width, height);
                }
                
                ctx.drawImage(img, 0, 0, width, height);
                const dataUrl = canvas.toDataURL('image/png', 1.0);
                URL.revokeObjectURL(svgUrl);
                resolve(dataUrl);
            };
            
            img.onerror = () => {
                URL.revokeObjectURL(svgUrl);
                reject(new Error('Failed to convert SVG to PNG'));
            };
            
            img.src = svgUrl;
        });
    }

    /**
     * Load jsPDF library dynamically
     */
    async loadJsPDF() {
        // Check if jsPDF is already loaded
        if (window.jsPDF) {
            return { jsPDF: window.jsPDF };
        }

        console.log('Loading jsPDF library...');

        // Try multiple CDN sources for better reliability
        const cdnSources = [
            'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
            'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js',
            'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js'
        ];

        // Try loading from each CDN source
        for (const src of cdnSources) {
            try {
                const result = await this.tryLoadJsPDF(src);
                return result;
            } catch (error) {
                console.warn(`Failed to load jsPDF from ${src}:`, error.message);
                continue;
            }
        }

        throw new Error('Failed to load jsPDF from all CDN sources');
    }

    /**
     * Try loading jsPDF from a specific CDN source
     */
    async tryLoadJsPDF(src) {
        return new Promise((resolve, reject) => {
            // Check if script is already loading/loaded
            const existingScript = document.querySelector(`script[src="${src}"]`);
            if (existingScript) {
                // Script already exists, wait for it or reject if failed
                if (window.jsPDF || (window.jspdf && window.jspdf.jsPDF)) {
                    resolve({ jsPDF: window.jsPDF || window.jspdf.jsPDF });
                    return;
                }
            }
            
            const script = document.createElement('script');
            script.src = src;
            
            script.onload = () => {
                console.log(`jsPDF script loaded from ${src}, checking window.jsPDF...`);
                
                // Give a small delay for the library to initialize
                setTimeout(() => {
                    if (window.jsPDF) {
                        console.log('jsPDF available on window object');
                        resolve({ jsPDF: window.jsPDF });
                    } else if (window.jspdf && window.jspdf.jsPDF) {
                        console.log('jsPDF available as window.jspdf.jsPDF');
                        resolve({ jsPDF: window.jspdf.jsPDF });
                    } else {
                        console.error('jsPDF not found on window object after loading');
                        console.log('Available on window:', Object.keys(window).filter(k => k.toLowerCase().includes('pdf')));
                        reject(new Error('jsPDF failed to load - not found on window object'));
                    }
                }, 100);
            };
            
            script.onerror = (error) => {
                console.error(`Failed to load jsPDF script from ${src}:`, error);
                reject(new Error(`Failed to load jsPDF library from ${src}`));
            };
            
            // Set timeout for loading
            setTimeout(() => {
                reject(new Error(`Timeout loading jsPDF from ${src}`));
            }, 10000);
            
            document.head.appendChild(script);
        });
    }

    /**
     * Inline styles to ensure SVG renders correctly in different contexts
     * @param {SVGElement} svgElement - SVG element to process
     */
    inlineStyles(svgElement) {
        try {
            // Get all stylesheets from document and apply them to SVG
            const styleSheets = Array.from(document.styleSheets);
            let allStyles = '';
            
            styleSheets.forEach(sheet => {
                try {
                    const rules = Array.from(sheet.cssRules || sheet.rules);
                    rules.forEach(rule => {
                        if (rule.type === CSSRule.STYLE_RULE) {
                            allStyles += rule.cssText + '\n';
                        }
                    });
                } catch (e) {
                    // Skip inaccessible stylesheets
                }
            });
            
            // Add style element to SVG
            if (allStyles) {
                const styleElement = document.createElementNS('http://www.w3.org/2000/svg', 'style');
                styleElement.textContent = allStyles;
                svgElement.insertBefore(styleElement, svgElement.firstChild);
            }
            
            // Also inline computed styles for critical elements
            const allElements = svgElement.querySelectorAll('*');
            allElements.forEach(element => {
                try {
                    const computedStyles = window.getComputedStyle(element);
                    const importantStyles = ['fill', 'stroke', 'stroke-width', 'font-family', 'font-size', 'font-weight'];
                    const styleObj = {};
                    
                    importantStyles.forEach(prop => {
                        const value = computedStyles.getPropertyValue(prop);
                        if (value && value !== 'none') {
                            styleObj[prop] = value;
                        }
                    });
                    
                    if (Object.keys(styleObj).length > 0) {
                        const currentStyle = element.getAttribute('style') || '';
                        const newStyles = Object.entries(styleObj)
                            .map(([prop, value]) => `${prop}: ${value}`)
                            .join('; ');
                        element.setAttribute('style', currentStyle + '; ' + newStyles);
                    }
                } catch (e) {
                    // Skip elements that can't be styled
                }
            });
        } catch (error) {
            console.warn('Failed to inline styles:', error);
            // Continue without inlining styles
        }
    }

    /**
     * Download blob as file with better browser compatibility
     * @param {Blob} blob - Blob to download
     * @param {string} filename - Filename for download
     */
    downloadBlob(blob, filename) {
        console.log('🔽 Attempting to download blob:', { size: blob.size, type: blob.type, filename });
        
        if (!blob || blob.size === 0) {
            console.error('❌ Invalid blob for download');
            alert('Export failed: Invalid file generated');
            return;
        }
        
        try {
            // Use modern download API if available (IE/Edge)
            if (window.navigator && window.navigator.msSaveOrOpenBlob) {
                window.navigator.msSaveOrOpenBlob(blob, filename);
                console.log('✅ Downloaded using IE/Edge API');
                return;
            }
            
            // Standard approach: create download link
            const url = URL.createObjectURL(blob);
            console.log('📎 Created object URL:', url.substring(0, 50) + '...');
            
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.style.display = 'none';
            a.style.position = 'absolute';
            a.style.left = '-9999px';
            
            // Add to DOM and trigger click
            document.body.appendChild(a);
            console.log('🔗 Added download link to DOM');
            
            // Force click event
            a.click();
            console.log('👆 Triggered click event');
            
            // Alternative click methods for better browser compatibility
            if (typeof a.click === 'function') {
                a.click();
            } else {
                // Fallback for older browsers
                const clickEvent = document.createEvent('MouseEvents');
                clickEvent.initEvent('click', true, false);
                a.dispatchEvent(clickEvent);
            }
            
            // Cleanup after a longer delay to ensure download starts
            setTimeout(() => {
                try {
                    if (document.body.contains(a)) {
                        document.body.removeChild(a);
                    }
                    URL.revokeObjectURL(url);
                    console.log('🧹 Download cleanup completed');
                } catch (cleanupError) {
                    console.warn('Cleanup failed:', cleanupError);
                }
            }, 1000);
            
            console.log('✅ Download initiated successfully');
            
            // Show user feedback
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #28a745;
                color: white;
                padding: 10px 20px;
                border-radius: 4px;
                z-index: 10000;
                font-family: Arial, sans-serif;
            `;
            notification.textContent = `📥 Downloading ${filename}...`;
            document.body.appendChild(notification);
            
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 3000);
            
        } catch (error) {
            console.error('❌ Primary download method failed:', error);
            
            // Fallback: try to open in new window
            try {
                const url = URL.createObjectURL(blob);
                const newWindow = window.open(url, '_blank');
                if (!newWindow) {
                    console.error('❌ Popup blocked');
                    alert('Download blocked by popup blocker. Please allow popups for this site or check your Downloads folder.');
                } else {
                    console.log('✅ Opened in new window as fallback');
                }
            } catch (fallbackError) {
                console.error('❌ Fallback also failed:', fallbackError);
                alert('Download failed. Please check browser permissions and try again.');
            }
        }
    }

    /**
     * Add SVG directly to PDF as vector graphics
     * @param {jsPDF} pdf - PDF document
     * @param {SVGElement} svgElement - SVG element to add
     * @param {number} x - X position
     * @param {number} y - Y position  
     * @param {number} width - Width in PDF units
     * @param {number} height - Height in PDF units
     */
    async addSvgToPdf(pdf, svgElement, x, y, width, height) {
        try {
            // Prepare SVG for PDF conversion
            const svgClone = svgElement.cloneNode(true);
            
            // Ensure proper SVG attributes
            svgClone.setAttribute('width', width * 3.779527559); // Convert mm to px
            svgClone.setAttribute('height', height * 3.779527559);
            svgClone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            svgClone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
            
            // Inline all styles to ensure they're preserved
            this.inlineStyles(svgClone);
            
            // Get SVG as string
            const svgString = new XMLSerializer().serializeToString(svgClone);
            
            // Use jsPDF's SVG support (if available)
            if (pdf.svg) {
                // jsPDF has native SVG support
                await new Promise((resolve, reject) => {
                    pdf.svg(svgString, {
                        x: x,
                        y: y,
                        width: width,
                        height: height
                    }).then(resolve).catch(reject);
                });
            } else {
                // Fallback: convert SVG elements to PDF primitives
                await this.convertSvgElementsToPdf(pdf, svgClone, x, y, width, height);
            }
        } catch (error) {
            console.warn('Direct SVG to PDF failed, falling back to raster:', error);
            // Fallback to PNG conversion if direct SVG fails
            const pngDataUrl = await this.svgToPngDataUrl(svgElement, {
                scale: 2,
                backgroundColor: 'white'
            });
            pdf.addImage(pngDataUrl, 'PNG', x, y, width, height);
        }
    }

    /**
     * Convert SVG elements to PDF primitives manually
     * @param {jsPDF} pdf - PDF document
     * @param {SVGElement} svgElement - SVG element
     * @param {number} baseX - Base X offset
     * @param {number} baseY - Base Y offset
     * @param {number} scaleWidth - Width scale factor
     * @param {number} scaleHeight - Height scale factor
     */
    async convertSvgElementsToPdf(pdf, svgElement, baseX, baseY, scaleWidth, scaleHeight) {
        const svgRect = svgElement.getBoundingClientRect();
        const scaleX = scaleWidth / svgRect.width;
        const scaleY = scaleHeight / svgRect.height;
        
        // Process different SVG elements
        const elements = svgElement.querySelectorAll('*');
        
        elements.forEach(element => {
            const tagName = element.tagName.toLowerCase();
            
            try {
                switch (tagName) {
                    case 'rect':
                        this.addRectToPdf(pdf, element, baseX, baseY, scaleX, scaleY);
                        break;
                    case 'circle':
                        this.addCircleToPdf(pdf, element, baseX, baseY, scaleX, scaleY);
                        break;
                    case 'ellipse':
                        this.addEllipseToPdf(pdf, element, baseX, baseY, scaleX, scaleY);
                        break;
                    case 'line':
                        this.addLineToPdf(pdf, element, baseX, baseY, scaleX, scaleY);
                        break;
                    case 'path':
                        this.addPathToPdf(pdf, element, baseX, baseY, scaleX, scaleY);
                        break;
                    case 'text':
                        this.addTextToPdf(pdf, element, baseX, baseY, scaleX, scaleY);
                        break;
                    case 'polygon':
                    case 'polyline':
                        this.addPolygonToPdf(pdf, element, baseX, baseY, scaleX, scaleY);
                        break;
                }
            } catch (error) {
                console.warn(`Failed to convert ${tagName} to PDF:`, error);
            }
        });
    }

    /**
     * Add rectangle to PDF
     */
    addRectToPdf(pdf, element, baseX, baseY, scaleX, scaleY) {
        const x = parseFloat(element.getAttribute('x') || 0) * scaleX + baseX;
        const y = parseFloat(element.getAttribute('y') || 0) * scaleY + baseY;
        const width = parseFloat(element.getAttribute('width') || 0) * scaleX;
        const height = parseFloat(element.getAttribute('height') || 0) * scaleY;
        
        const fill = this.getElementFill(element);
        const stroke = this.getElementStroke(element);
        
        if (fill && fill !== 'none') {
            pdf.setFillColor(fill);
            pdf.rect(x, y, width, height, 'F');
        }
        
        if (stroke && stroke !== 'none') {
            pdf.setDrawColor(stroke);
            const strokeWidth = parseFloat(element.getAttribute('stroke-width') || 1);
            pdf.setLineWidth(strokeWidth * Math.min(scaleX, scaleY));
            pdf.rect(x, y, width, height, 'S');
        }
    }

    /**
     * Add circle to PDF
     */
    addCircleToPdf(pdf, element, baseX, baseY, scaleX, scaleY) {
        const cx = parseFloat(element.getAttribute('cx') || 0) * scaleX + baseX;
        const cy = parseFloat(element.getAttribute('cy') || 0) * scaleY + baseY;
        const r = parseFloat(element.getAttribute('r') || 0) * Math.min(scaleX, scaleY);
        
        const fill = this.getElementFill(element);
        const stroke = this.getElementStroke(element);
        
        if (fill && fill !== 'none') {
            pdf.setFillColor(fill);
            pdf.circle(cx, cy, r, 'F');
        }
        
        if (stroke && stroke !== 'none') {
            pdf.setDrawColor(stroke);
            const strokeWidth = parseFloat(element.getAttribute('stroke-width') || 1);
            pdf.setLineWidth(strokeWidth * Math.min(scaleX, scaleY));
            pdf.circle(cx, cy, r, 'S');
        }
    }

    /**
     * Add text to PDF
     */
    addTextToPdf(pdf, element, baseX, baseY, scaleX, scaleY) {
        const x = parseFloat(element.getAttribute('x') || 0) * scaleX + baseX;
        const y = parseFloat(element.getAttribute('y') || 0) * scaleY + baseY;
        const text = element.textContent || '';
        
        if (!text.trim()) return;
        
        const fill = this.getElementFill(element);
        if (fill && fill !== 'none') {
            pdf.setTextColor(fill);
        }
        
        // Set font size (convert from SVG to PDF units)
        const fontSize = this.getElementFontSize(element) * Math.min(scaleX, scaleY);
        pdf.setFontSize(Math.max(fontSize * 0.75, 8)); // Convert px to pt and ensure minimum
        
        pdf.text(text, x, y);
    }

    /**
     * Get element fill color
     */
    getElementFill(element) {
        const fill = element.getAttribute('fill') || 
                    this.getStyleProperty(element, 'fill') || 
                    'black';
        return this.convertColorToPdf(fill);
    }

    /**
     * Get element stroke color
     */
    getElementStroke(element) {
        const stroke = element.getAttribute('stroke') || 
                      this.getStyleProperty(element, 'stroke') || 
                      'none';
        return this.convertColorToPdf(stroke);
    }

    /**
     * Get element font size
     */
    getElementFontSize(element) {
        const fontSize = element.getAttribute('font-size') || 
                        this.getStyleProperty(element, 'font-size') || 
                        '12px';
        return parseFloat(fontSize);
    }

    /**
     * Get style property from element
     */
    getStyleProperty(element, property) {
        const style = element.getAttribute('style');
        if (!style) return null;
        
        const match = style.match(new RegExp(`${property}\\s*:\\s*([^;]+)`));
        return match ? match[1].trim() : null;
    }

    /**
     * Convert color to PDF format
     */
    convertColorToPdf(color) {
        if (!color || color === 'none') return null;
        
        // Handle hex colors
        if (color.startsWith('#')) {
            return color;
        }
        
        // Handle named colors
        const colorMap = {
            'black': '#000000',
            'white': '#ffffff',
            'red': '#ff0000',
            'green': '#008000',
            'blue': '#0000ff',
            'gray': '#808080',
            'grey': '#808080'
        };
        
        return colorMap[color.toLowerCase()] || '#000000';
    }

    /**
     * Add line to PDF
     */
    addLineToPdf(pdf, element, baseX, baseY, scaleX, scaleY) {
        const x1 = parseFloat(element.getAttribute('x1') || 0) * scaleX + baseX;
        const y1 = parseFloat(element.getAttribute('y1') || 0) * scaleY + baseY;
        const x2 = parseFloat(element.getAttribute('x2') || 0) * scaleX + baseX;
        const y2 = parseFloat(element.getAttribute('y2') || 0) * scaleY + baseY;
        
        const stroke = this.getElementStroke(element);
        if (stroke && stroke !== 'none') {
            pdf.setDrawColor(stroke);
            const strokeWidth = parseFloat(element.getAttribute('stroke-width') || 1);
            pdf.setLineWidth(strokeWidth * Math.min(scaleX, scaleY));
            pdf.line(x1, y1, x2, y2);
        }
    }

    /**
     * Add path to PDF (simplified - handles basic paths)
     */
    addPathToPdf(pdf, element, baseX, baseY, scaleX, scaleY) {
        const d = element.getAttribute('d');
        if (!d) return;
        
        // This is a simplified path handler - for complex paths, 
        // the SVG would need full path parsing
        const stroke = this.getElementStroke(element);
        const fill = this.getElementFill(element);
        
        if (stroke && stroke !== 'none') {
            pdf.setDrawColor(stroke);
            const strokeWidth = parseFloat(element.getAttribute('stroke-width') || 1);
            pdf.setLineWidth(strokeWidth * Math.min(scaleX, scaleY));
        }
        
        // For now, we'll skip complex path rendering and let it fall back to raster
        console.warn('Complex path rendering not fully implemented, may fall back to raster');
    }

    /**
     * Add polygon/polyline to PDF
     */
    addPolygonToPdf(pdf, element, baseX, baseY, scaleX, scaleY) {
        const points = element.getAttribute('points');
        if (!points) return;
        
        const stroke = this.getElementStroke(element);
        const fill = this.getElementFill(element);
        
        // Parse points
        const pointArray = points.trim().split(/[\s,]+/).map(Number);
        if (pointArray.length < 4) return;
        
        const scaledPoints = [];
        for (let i = 0; i < pointArray.length; i += 2) {
            scaledPoints.push([
                pointArray[i] * scaleX + baseX,
                pointArray[i + 1] * scaleY + baseY
            ]);
        }
        
        if (scaledPoints.length < 2) return;
        
        // Draw the polygon/polyline
        if (fill && fill !== 'none') {
            pdf.setFillColor(fill);
        }
        
        if (stroke && stroke !== 'none') {
            pdf.setDrawColor(stroke);
            const strokeWidth = parseFloat(element.getAttribute('stroke-width') || 1);
            pdf.setLineWidth(strokeWidth * Math.min(scaleX, scaleY));
        }
        
        // Start path
        pdf.lines(scaledPoints.slice(1).map(point => [
            point[0] - scaledPoints[0][0],
            point[1] - scaledPoints[0][1]
        ]), scaledPoints[0][0], scaledPoints[0][1], [1, 1], 
        element.tagName.toLowerCase() === 'polygon' ? 'F' : 'S');
    }

    /**
     * Apply patent-friendly styling to SVG
     * @param {SVGElement} svgElement - SVG element to modify
     */
    applyPatentFriendlyStyling(svgElement) {
        console.log('Applying patent-friendly styling...');
        
        try {
            // Add SVG pattern definitions for different fill types
            this.addPatentPatterns(svgElement);
            
            // Process all elements in the SVG
            const allElements = svgElement.querySelectorAll('*');
            
            allElements.forEach(element => {
                // Convert colors to black/white with patterns
                this.convertColorsToPatentCompliant(element);

                // Ensure minimum 12pt font size
                this.enforceMinimumFontSize(element);

                // Format reference numbers for patent compliance
                this.formatPatentReferenceNumbers(element);

                // Remove problematic styling
                this.removeNonPatentCompliantStyles(element);
            });
            
            console.log('Patent-friendly styling applied successfully');
        } catch (error) {
            console.warn('Failed to apply patent-friendly styling:', error);
        }
    }

    /**
     * Add pattern definitions for patent-compliant fills
     * @param {SVGElement} svgElement - SVG element to add patterns to
     */
    addPatentPatterns(svgElement) {
        // Create or find defs element
        let defs = svgElement.querySelector('defs');
        if (!defs) {
            defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
            svgElement.insertBefore(defs, svgElement.firstChild);
        }

        const patterns = [
            {
                id: 'patent-dots',
                pattern: '<circle cx="2" cy="2" r="1" fill="black"/>',
                width: 4, height: 4
            },
            {
                id: 'patent-diagonal',
                pattern: '<path d="M0,4 L4,0 M-1,1 L1,-1 M3,5 L5,3" stroke="black" stroke-width="0.5"/>',
                width: 4, height: 4
            },
            {
                id: 'patent-cross',
                pattern: '<path d="M0,2 L4,2 M2,0 L2,4" stroke="black" stroke-width="0.5"/>',
                width: 4, height: 4
            },
            {
                id: 'patent-vertical',
                pattern: '<path d="M1,0 L1,4 M3,0 L3,4" stroke="black" stroke-width="0.5"/>',
                width: 4, height: 4
            },
            {
                id: 'patent-horizontal',
                pattern: '<path d="M0,1 L4,1 M0,3 L4,3" stroke="black" stroke-width="0.5"/>',
                width: 4, height: 4
            }
        ];

        patterns.forEach(patternDef => {
            // Check if pattern already exists
            if (!defs.querySelector(`#${patternDef.id}`)) {
                const pattern = document.createElementNS('http://www.w3.org/2000/svg', 'pattern');
                pattern.setAttribute('id', patternDef.id);
                pattern.setAttribute('patternUnits', 'userSpaceOnUse');
                pattern.setAttribute('width', patternDef.width);
                pattern.setAttribute('height', patternDef.height);
                pattern.innerHTML = patternDef.pattern;
                defs.appendChild(pattern);
            }
        });
    }

    /**
     * Convert colors to patent-compliant black/white with patterns
     * @param {Element} element - Element to process
     */
    convertColorsToPatentCompliant(element) {
        const colorMappings = {
            // Common gray colors to patterns
            '#808080': 'url(#patent-dots)',
            '#666666': 'url(#patent-diagonal)',
            '#999999': 'url(#patent-cross)',
            '#cccccc': 'url(#patent-vertical)',
            '#f0f0f0': 'url(#patent-horizontal)',
            'gray': 'url(#patent-dots)',
            'grey': 'url(#patent-dots)',
            'lightgray': 'url(#patent-horizontal)',
            'darkgray': 'url(#patent-diagonal)',
            // Color conversions to patterns
            '#ff0000': 'url(#patent-diagonal)', // red
            '#00ff00': 'url(#patent-cross)',    // green
            '#0000ff': 'url(#patent-dots)',     // blue
            '#ffff00': 'url(#patent-vertical)', // yellow
            '#ff00ff': 'url(#patent-horizontal)', // magenta
            '#00ffff': 'url(#patent-dots)',     // cyan
        };

        // Process fill attribute
        const fill = element.getAttribute('fill');
        if (fill && fill !== 'none' && fill !== '#000000' && fill !== 'black') {
            if (fill === '#ffffff' || fill === 'white') {
                element.setAttribute('fill', 'white');
            } else if (colorMappings[fill.toLowerCase()]) {
                element.setAttribute('fill', colorMappings[fill.toLowerCase()]);
            } else {
                // Convert any other color to black
                element.setAttribute('fill', 'black');
            }
        }

        // Process stroke attribute
        const stroke = element.getAttribute('stroke');
        if (stroke && stroke !== 'none' && stroke !== '#000000' && stroke !== 'black') {
            if (stroke === '#ffffff' || stroke === 'white') {
                element.setAttribute('stroke', 'white');
            } else {
                element.setAttribute('stroke', 'black');
            }
        }

        // Process style attribute
        const style = element.getAttribute('style');
        if (style) {
            let newStyle = style;
            
            // Replace colors in style
            Object.keys(colorMappings).forEach(color => {
                const regex = new RegExp(`(fill|stroke)\\s*:\\s*${color.replace('#', '\\#')}`, 'gi');
                newStyle = newStyle.replace(regex, (match, property) => {
                    if (property.toLowerCase() === 'fill') {
                        return `${property}: ${colorMappings[color]}`;
                    } else {
                        return `${property}: black`;
                    }
                });
            });
            
            // Convert other colors to black
            newStyle = newStyle.replace(/(fill|stroke)\s*:\s*#[0-9a-f]{6}/gi, (match, property) => {
                if (match.includes('#ffffff') || match.includes('white')) {
                    return match; // Keep white
                }
                return `${property}: black`;
            });
            
            element.setAttribute('style', newStyle);
        }
    }

    /**
     * Enforce minimum 12pt font size
     * @param {Element} element - Element to process
     */
    enforceMinimumFontSize(element) {
        const minFontSizePt = 12;
        const minFontSizePx = minFontSizePt * 1.333; // Convert pt to px (1pt ≈ 1.333px)

        // Check font-size attribute
        const fontSize = element.getAttribute('font-size');
        if (fontSize) {
            const sizeValue = parseFloat(fontSize);
            if (fontSize.includes('pt') && sizeValue < minFontSizePt) {
                element.setAttribute('font-size', `${minFontSizePt}pt`);
            } else if (fontSize.includes('px') && sizeValue < minFontSizePx) {
                element.setAttribute('font-size', `${minFontSizePx}px`);
            } else if (!fontSize.includes('pt') && !fontSize.includes('px') && sizeValue < minFontSizePx) {
                element.setAttribute('font-size', `${minFontSizePx}px`);
            }
        }

        // Check style attribute for font-size
        const style = element.getAttribute('style');
        if (style && style.includes('font-size')) {
            let newStyle = style.replace(/font-size\s*:\s*([^;]+)/gi, (match, size) => {
                const sizeValue = parseFloat(size);
                if (size.includes('pt') && sizeValue < minFontSizePt) {
                    return `font-size: ${minFontSizePt}pt`;
                } else if (size.includes('px') && sizeValue < minFontSizePx) {
                    return `font-size: ${minFontSizePx}px`;
                } else if (!size.includes('pt') && !size.includes('px') && sizeValue < minFontSizePx) {
                    return `font-size: ${minFontSizePx}px`;
                }
                return match;
            });
            element.setAttribute('style', newStyle);
        }
    }

    /**
     * Format reference numbers for patent compliance
     * @param {Element} element - SVG element to process
     */
    formatPatentReferenceNumbers(element) {
        // Process text elements that might contain reference numbers
        if (element.tagName === 'text' || element.tagName === 'tspan') {
            const textContent = element.textContent;
            if (textContent) {
                // Pattern to match reference numbers like "system (100)", "component (25)", etc.
                const referencePattern = /(.+?)\s*\((\d+)\)/g;
                let match;
                let hasReferences = false;

                // Check if text contains reference numbers
                while ((match = referencePattern.exec(textContent)) !== null) {
                    hasReferences = true;
                    break;
                }

                if (hasReferences) {
                    // Reset regex for replacement
                    referencePattern.lastIndex = 0;

                    // For SVG, we need to create separate tspan elements to make reference numbers bold
                    const parts = [];
                    let lastIndex = 0;
                    let match;

                    while ((match = referencePattern.exec(textContent)) !== null) {
                        // Add text before the match
                        if (match.index > lastIndex) {
                            parts.push({
                                text: textContent.substring(lastIndex, match.index),
                                bold: false
                            });
                        }

                        // Add the entity name (normal)
                        parts.push({
                            text: match[1].trim() + ' ',
                            bold: false
                        });

                        // Add the reference number (bold)
                        parts.push({
                            text: match[2],
                            bold: true
                        });

                        lastIndex = match.index + match[0].length;
                    }

                    // Add any remaining text
                    if (lastIndex < textContent.length) {
                        parts.push({
                            text: textContent.substring(lastIndex),
                            bold: false
                        });
                    }

                    // Clear existing text content
                    element.textContent = '';

                    // Create tspan elements for each part
                    parts.forEach(part => {
                        if (part.text.trim()) {
                            const tspan = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
                            tspan.textContent = part.text;

                            if (part.bold) {
                                tspan.setAttribute('font-weight', 'bold');
                                // Also add to style for better compatibility
                                tspan.setAttribute('style', 'font-weight: bold;');
                            }

                            element.appendChild(tspan);
                        }
                    });

                    console.log(`Formatted reference numbers in text: "${textContent}" -> parts:`, parts);
                }
            }
        }
    }

    /**
     * Remove non-patent-compliant styles
     * @param {Element} element - Element to process
     */
    removeNonPatentCompliantStyles(element) {
        // Remove gradient fills
        const fill = element.getAttribute('fill');
        if (fill && (fill.includes('gradient') || fill.includes('linear') || fill.includes('radial'))) {
            element.setAttribute('fill', 'black');
        }

        // Remove shadows, glows, and other effects
        const style = element.getAttribute('style');
        if (style) {
            let newStyle = style
                .replace(/filter\s*:[^;]+;?/gi, '') // Remove filters
                .replace(/text-shadow\s*:[^;]+;?/gi, '') // Remove text shadows
                .replace(/box-shadow\s*:[^;]+;?/gi, '') // Remove box shadows
                .replace(/gradient\([^)]+\)/gi, 'black') // Replace gradients
                .replace(/opacity\s*:\s*[^;]+;?/gi, ''); // Remove opacity for clarity
            
            element.setAttribute('style', newStyle);
        }

        // Remove problematic attributes
        ['filter', 'opacity'].forEach(attr => {
            if (element.hasAttribute(attr)) {
                element.removeAttribute(attr);
            }
        });
    }

    /**
     * Get export options for UI
     */
    getExportOptions() {
        return {
            png: {
                scales: [1, 1.5, 2, 3, 4],
                qualities: [0.8, 0.9, 1.0],
                backgrounds: ['#ffffff', '#f8f9fa', '#000000', 'transparent']
            },
            pdf: {
                formats: ['A4', 'A3', 'Letter', 'Legal'],
                orientations: ['portrait', 'landscape'],
                margins: [10, 15, 20, 25, 30]
            }
        };
    }
}