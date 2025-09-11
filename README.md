# 🚀 AI-Powered Mermaid Diagram Generator

[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.3.6-646CFF.svg)](https://vitejs.dev/)

Transform natural language descriptions into beautiful diagrams using AI! This powerful web application converts process descriptions into professional Mermaid diagrams with support for multiple AI providers and secure API key management.

![Mermaid Diagram Generator Demo](https://via.placeholder.com/800x400/2196F3/FFFFFF?text=Mermaid+Diagram+Generator+Demo)

## ✨ Features

### 🤖 Multi-AI Provider Support
- **OpenAI GPT Models** - GPT-4, GPT-4 Turbo, GPT-3.5 Turbo
- **Anthropic Claude** - Claude 3.5 Sonnet, Claude 3 Opus, Claude 3 Haiku
- **DeepSeek** - DeepSeek Chat, DeepSeek Coder
- **Ollama** - Local AI models (Llama, CodeLlama, etc.)
- **Local Parser** - Rule-based parsing (no API required)

### 📊 17 Diagram Types Supported
- **Flowchart** - Process flows and decision trees
- **Sequence Diagram** - Interactions between actors/objects
- **Class Diagram** - Object-oriented relationships
- **State Diagram** - State transitions and behaviors
- **ER Diagram** - Database entity relationships
- **User Journey** - User experience flows
- **Gantt Chart** - Project timelines
- **Pie Chart** - Proportional data representation
- **C4 Diagram** - Software architecture
- **Mindmap** - Hierarchical concept mapping
- And 7 more diagram types!

### 🔒 Advanced Security Features
- **Client-Side Encryption** - AES-GCM encryption for API keys
- **Session-Only Storage** - Keys never stored permanently (optional)
- **24-Hour Expiry** - Automatic key deletion for persistent storage
- **No Server Transmission** - All processing happens in your browser
- **Security Warnings** - Clear indicators and educational content

### 📥 Professional Export Options
- **PNG Export** - High-resolution images (1x-4x scaling)
- **PDF Export** - Professional documents with timestamps
- **Custom Options** - Background colors, page formats, margins
- **Batch Export** - Export same diagram in multiple formats

### 🎨 User Experience
- **Real-time Preview** - Instant diagram generation
- **Copy to Clipboard** - Easy code sharing
- **Responsive Design** - Works on desktop and mobile
- **Dark/Light Themes** - Automatic theme detection
- **Hot Reload** - Development mode with instant updates

## 🚀 Quick Start

### Prerequisites
- Node.js 18.0.0 or higher
- npm or yarn package manager
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/mermaid-editor.git
   cd mermaid-editor
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   ```
   http://localhost:3000
   ```

### Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## 📖 Usage Guide

### Basic Usage

1. **Choose AI Provider**
   - Select from Local Parser, Ollama, OpenAI, Claude, or DeepSeek
   - Configure API keys if needed (see Security section)

2. **Describe Your Process**
   ```
   When a user wants to register, they first fill out a form with their details. 
   The system validates the information and checks if the email already exists. 
   If it exists, show an error. Otherwise, create the account, send a confirmation email, 
   and redirect to the dashboard.
   ```

3. **Select Diagram Type**
   - Choose from 17 available diagram types
   - Flowchart recommended for process descriptions

4. **Generate Diagram**
   - Click "Generate Diagram" 
   - View real-time preview
   - Copy Mermaid code or export as PNG/PDF

### AI Provider Configuration

#### Local Parser (No API Required)
- Rule-based processing
- Works offline
- Best for simple flowcharts
- No configuration needed

#### OpenAI Setup
1. Get API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Select storage option (Session-only or 24-hour encrypted)
3. Choose model (GPT-4 recommended)
4. Test connection before use

#### Claude Setup
1. Get API key from [Anthropic Console](https://console.anthropic.com/)
2. Key format: `sk-ant-...`
3. Select Claude 3.5 Sonnet for best results
4. Configure storage preferences

#### DeepSeek Setup
1. Register at [DeepSeek Platform](https://platform.deepseek.com/)
2. Generate API key
3. Choose DeepSeek Chat or Coder model
4. Test connection

#### Ollama Setup (Local AI)
1. Install [Ollama](https://ollama.ai/)
2. Pull a model: `ollama pull llama3.2`
3. Start Ollama service
4. Configure URL (default: http://localhost:11434)

## 🔒 Security & Privacy

### API Key Security

This application implements **bank-level security** for your API keys:

#### 🔐 Encryption Details
- **Algorithm**: AES-GCM (256-bit)
- **Key Derivation**: PBKDF2 (100,000 iterations)
- **Salt**: Cryptographically secure random
- **Client-Side Only**: Never sent to any server

#### 🛡️ Storage Options

**Session-Only Storage (Recommended)**
- ✅ Keys stored in memory only
- ✅ Automatically cleared when tab closes
- ✅ Maximum security
- ❌ Need to re-enter keys each session

**24-Hour Encrypted Storage**
- ✅ Keys encrypted and stored locally
- ✅ Automatic expiration after 24 hours
- ✅ Convenient for daily use
- ⚠️ Stored on device (encrypted)

#### 🔍 Security Indicators

The application provides clear security status:
- 🔒 **Encrypted & stored (24h)** - Key encrypted in localStorage
- 🔓 **Session only** - Key in memory only
- ❌ **Storage failed** - Encryption error occurred

### Privacy Features

✅ **No Server Processing** - All AI calls made directly from your browser
✅ **No Data Collection** - No usage analytics or tracking
✅ **No Key Transmission** - API keys never leave your device unencrypted
✅ **Open Source** - Full transparency, audit the code yourself
✅ **Local First** - Works offline with local parser

### Security Best Practices

1. **Use Session-Only Storage** when possible
2. **Clear Keys Regularly** using the "🗑️ Clear All Keys" button
3. **Monitor API Usage** in your provider dashboards
4. **Use Dedicated API Keys** for this application only
5. **Keep Browser Updated** for latest security features

## 📥 Export Functionality

### PNG Export
- **High Resolution**: 1x to 4x scaling options
- **Custom Backgrounds**: White, gray, black, or transparent
- **Quality Control**: 80%, 90%, or 100% compression
- **File Size**: ~100KB to 1MB+ depending on scale
- **Use Cases**: Documentation, presentations, web publishing

### PDF Export
- **Professional Layout**: Auto-fitted with titles and timestamps
- **Page Formats**: A4, A3, Letter, Legal
- **Orientations**: Portrait or Landscape  
- **Custom Margins**: 10mm to 30mm spacing
- **Use Cases**: Reports, printing, formal documentation

### Export Process
1. Generate diagram first
2. Click "📥 Export ▼" button
3. Choose quick export (PNG/PDF) or custom options
4. File downloads automatically to your Downloads folder
5. Browser notification confirms successful export

## 🛠️ Development

### Project Structure
```
mermaid-editor/
├── src/
│   ├── components/          # Reusable UI components
│   ├── services/           
│   │   ├── AIProviders/    # AI service integrations
│   │   └── DiagramGenerators/ # Diagram generation logic
│   ├── utils/              # Utility functions
│   │   ├── exportUtils.js  # PNG/PDF export functionality
│   │   └── secureStorage.js # Encryption utilities
│   ├── styles/             # CSS styling
│   └── main.js             # Application entry point
├── index.html              # Main HTML template
├── vite.config.js          # Vite configuration
└── package.json            # Dependencies and scripts
```

### Available Scripts

```bash
# Development
npm run dev                 # Start development server
npm run build              # Build for production
npm run preview            # Preview production build

# Testing
npm test                   # Run E2E tests
npm run test:providers     # Test AI provider connections
npm run test:generators    # Test diagram generators
npm run test:export        # Test export functionality
npm run test:security      # Test security features
```

### Adding New AI Providers

1. **Create Provider Class**
   ```javascript
   // src/services/AIProviders/NewProvider.js
   import { BaseProvider } from './BaseProvider.js';

   export class NewProvider extends BaseProvider {
       constructor(config) {
           super('NewProvider');
           this.apiKey = config.apiKey;
       }

       async process(description, diagramType) {
           // Implementation here
       }
   }
   ```

2. **Register in Factory**
   ```javascript
   // src/services/AIProviders/AIProviderFactory.js
   import { NewProvider } from './NewProvider.js';

   // Add to create method
   case 'newprovider':
       return new NewProvider(config);
   ```

3. **Update UI**
   - Add provider settings in HTML
   - Add event listeners in main.js
   - Update provider switching logic

### Adding New Diagram Types

1. **Create Generator**
   ```javascript
   // src/services/DiagramGenerators/NewDiagramGenerator.js
   import { BaseDiagramGenerator } from './BaseDiagramGenerator.js';

   export class NewDiagramGenerator extends BaseDiagramGenerator {
       constructor() {
           super('newdiagram', 'New Diagram Type');
       }

       generate(description) {
           // Return mermaid syntax
       }
   }
   ```

2. **Register Generator**
   ```javascript
   // src/main.js
   DiagramRegistry.register(new NewDiagramGenerator());
   ```

## 🧪 Testing

### Manual Testing
1. Visit http://localhost:3000/export-test-complete.html
2. Run automated tests in browser
3. Check console for detailed logs
4. Verify file downloads work

### Security Testing
1. Inspect localStorage encryption
2. Verify API keys not in network requests
3. Test session-only storage behavior
4. Validate key expiration

### Export Testing
1. Generate various diagram types
2. Test PNG export with different scales
3. Test PDF export with different formats
4. Verify cross-browser compatibility

## 🤝 Contributing

1. **Fork the repository**
2. **Create feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit changes** (`git commit -m 'Add amazing feature'`)
4. **Push to branch** (`git push origin feature/amazing-feature`)
5. **Open Pull Request**

### Code Style
- Use ES6+ features
- Follow existing naming conventions
- Add JSDoc comments for functions
- Include error handling
- Write tests for new features

## 📜 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Mermaid](https://mermaid.js.org/) - Diagram rendering engine
- [Vite](https://vitejs.dev/) - Build tool and dev server
- [OpenAI](https://openai.com/) - GPT models
- [Anthropic](https://anthropic.com/) - Claude models  
- [DeepSeek](https://deepseek.com/) - DeepSeek models
- [Ollama](https://ollama.ai/) - Local AI runtime

## 📞 Support

- 📧 **Email**: [your-email@example.com](mailto:your-email@example.com)
- 🐛 **Issues**: [GitHub Issues](https://github.com/yourusername/mermaid-editor/issues)
- 📖 **Documentation**: [Wiki](https://github.com/yourusername/mermaid-editor/wiki)
- 💬 **Discussions**: [GitHub Discussions](https://github.com/yourusername/mermaid-editor/discussions)

---

**Made with ❤️ and AI** - Transform your ideas into beautiful diagrams instantly!