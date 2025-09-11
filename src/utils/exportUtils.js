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
                                this.downloadBlob(blob, `${diagramType}-diagram.png`);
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
        
        try {
            // Dynamic import of jsPDF to avoid loading unless needed
            const { jsPDF } = await this.loadJsPDF();
            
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

            // Convert SVG to PNG data URL for PDF
            const pngDataUrl = await this.svgToPngDataUrl(svgElement, {
                scale: 2,
                backgroundColor: 'transparent'
            });

            // Add image to PDF
            pdf.addImage(pngDataUrl, 'PNG', x, y, finalWidth, finalHeight);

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
            pdf.save(`${diagramType}-diagram.pdf`);
            
            return true;

        } catch (error) {
            throw new Error(`PDF export failed: ${error.message}`);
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

        // Load jsPDF from CDN
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
            script.onload = () => {
                if (window.jsPDF) {
                    resolve({ jsPDF: window.jsPDF });
                } else {
                    reject(new Error('jsPDF failed to load'));
                }
            };
            script.onerror = () => reject(new Error('Failed to load jsPDF library'));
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