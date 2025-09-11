# 📥 Export Features Documentation

## Overview

The mermaid diagram generator now supports exporting generated diagrams to high-quality **PNG** and **PDF** formats with comprehensive customization options.

## 🖼️ Export Formats

### PNG Export
- **High-resolution images** with customizable scaling (1x to 4x)
- **Background options**: White, Light Gray, Black, or Transparent
- **Quality control**: 80%, 90%, or 100% image quality
- **Perfect for**: Web usage, presentations, documentation

### PDF Export  
- **Professional documents** with multiple page formats
- **Page formats**: A4, A3, Letter, Legal
- **Orientations**: Portrait or Landscape
- **Margin control**: 10mm to 30mm margins
- **Auto-fitting**: Diagrams automatically scaled to fit page
- **Perfect for**: Reports, printing, professional documentation

## 🚀 How to Use

### Quick Export
1. **Generate a diagram** using any AI provider or local parser
2. **Click the "📥 Export ▼" button** in the output panel
3. **Choose your format**:
   - **🖼️ Export as PNG** - Instant PNG download with default settings
   - **📄 Export as PDF** - Instant PDF download with default settings

### Custom Export Options
1. **Generate a diagram** first
2. **Click "📥 Export ▼"** button
3. **Select "⚙️ Export Options..."**
4. **Customize settings**:
   - Switch between PNG and PDF tabs
   - Adjust quality, size, colors, margins
   - Preview your choices
5. **Click "📥 Export"** to download with custom settings

## ⚙️ Export Options

### PNG Settings
| Option | Values | Description |
|--------|--------|-------------|
| **Scale** | 1x - 4x | Higher = better quality, larger file |
| **Background** | White, Gray, Black, Transparent | Background color |
| **Quality** | 80% - 100% | Image compression quality |

#### PNG Recommendations
- **1x scale**: Quick sharing, small files (~100KB)
- **2x scale**: ✅ **Recommended** - Great quality, reasonable size (~300KB)  
- **4x scale**: Print quality, large files (~1MB+)
- **Transparent background**: Best for presentations and overlays

### PDF Settings
| Option | Values | Description |
|--------|--------|-------------|
| **Format** | A4, A3, Letter, Legal | Page size |
| **Orientation** | Portrait, Landscape | Page orientation |
| **Margin** | 10mm - 30mm | White space around diagram |
| **Background** | White, Gray, Transparent | Page background |

#### PDF Recommendations
- **Landscape + A4**: ✅ **Recommended** - Best for most diagrams
- **Portrait**: Better for tall, narrow diagrams
- **20mm margins**: Standard professional spacing
- **A3 format**: Large, complex diagrams

## 🔧 Technical Implementation

### Technologies Used
- **Canvas API**: High-quality SVG to PNG conversion
- **jsPDF**: Professional PDF generation
- **Web Crypto**: Client-side processing (no server uploads)

### Export Process
1. **SVG Extraction**: Gets diagram from DOM
2. **Canvas Rendering**: Converts SVG to high-resolution bitmap
3. **Format Conversion**: Creates PNG or PDF with options
4. **Automatic Download**: Saves to user's default download folder

### File Naming
- **PNG**: `{diagram-type}-diagram.png`
- **PDF**: `{diagram-type}-diagram.pdf`
- **Examples**: `flowchart-diagram.png`, `sequence-diagram.pdf`

## 🎯 Use Cases

### PNG Exports
- **📊 Documentation**: Embed in wikis, README files, blog posts
- **🎤 Presentations**: Insert into slides, reports  
- **💬 Communication**: Share via email, chat, social media
- **🌐 Web Publishing**: Use in websites, web applications

### PDF Exports
- **📋 Reports**: Include in business documents
- **🖨️ Printing**: High-quality paper printouts
- **📧 Formal Sharing**: Professional document distribution
- **📚 Archival**: Long-term document storage

## 🚀 Performance & Quality

### Export Speed
- **PNG**: ~1-2 seconds (depends on complexity and scale)
- **PDF**: ~2-3 seconds (includes jsPDF library loading)
- **Caching**: Library loads once, subsequent exports are faster

### Quality Comparison
| Scale | File Size | Best For |
|-------|-----------|----------|
| 1x | ~100KB | Quick sharing |
| 2x | ~300KB | **General use** ✅ |
| 3x | ~600KB | High-detail viewing |
| 4x | ~1MB+ | Print/professional |

### Browser Compatibility
- ✅ **Chrome**: Full support
- ✅ **Firefox**: Full support  
- ✅ **Safari**: Full support
- ✅ **Edge**: Full support
- ❌ **Internet Explorer**: Not supported

## 🛠️ Advanced Features

### Custom Export Options
```javascript
// Available programmatically
const exporter = new DiagramExporter();

// PNG with custom options  
await exporter.exportAsPNG('flowchart', {
  scale: 3,
  backgroundColor: '#ffffff',
  quality: 1.0
});

// PDF with custom options
await exporter.exportAsPDF('sequence', {
  format: 'A3',
  orientation: 'landscape', 
  margin: 15,
  backgroundColor: 'transparent'
});
```

### Export All Formats
- Generate diagram once
- Export to both PNG and PDF
- Same content, different use cases
- No quality loss between exports

## 🔒 Privacy & Security

### Client-Side Processing
- ✅ **No server uploads**: All processing happens in your browser
- ✅ **No data transmission**: Diagrams never leave your computer
- ✅ **Privacy preserved**: Content remains completely private
- ✅ **Offline capable**: Works without internet (after initial load)

### Data Handling
- **SVG → Canvas → File**: Direct browser conversion
- **Temporary memory**: No permanent storage of export data  
- **Automatic cleanup**: Memory cleared after export
- **No tracking**: Export actions not monitored or logged

## 🎨 Export Examples

### Flowchart Examples
- **Standard PNG**: Great for GitHub README files
- **High-res PNG**: Perfect for presentations
- **PDF Report**: Professional business documentation

### Sequence Diagram Examples  
- **Transparent PNG**: Overlay on existing documents
- **Black background**: Dark mode presentations
- **PDF Manual**: Technical specification documents

## 🚨 Troubleshooting

### Common Issues
| Problem | Solution |
|---------|----------|
| "No diagram found" | Generate a diagram first |
| Export button disabled | Wait for diagram to finish rendering |
| PDF too small | Try landscape orientation |
| PNG quality poor | Increase scale to 2x or higher |
| File not downloading | Check browser download permissions |

### Browser Issues
- **Pop-up blocked**: Allow downloads for this site
- **File not found**: Check default download folder
- **Export failed**: Refresh page and try again
- **Options not saving**: Enable localStorage for this site

### Quality Optimization
- **Blurry exports**: Increase PNG scale
- **Large file sizes**: Reduce scale or use PDF
- **Wrong colors**: Check background color settings
- **Cut-off content**: Increase PDF margins

## 📈 Performance Tips

### For Best Results
1. **Generate clean diagrams**: Better input = better output
2. **Choose appropriate scale**: 2x for most uses
3. **Consider file size**: Higher quality = larger files
4. **Test different formats**: PNG vs PDF for different needs
5. **Use appropriate backgrounds**: Match your intended use

### Batch Export Workflow
1. Generate diagram
2. Export PNG for web use
3. Export PDF for documentation  
4. Use same source, different formats
5. Maintain consistent quality

The export system is designed to be **fast**, **high-quality**, and **privacy-focused**, giving you professional-grade exports without compromising your data security!