# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Architecture Overview

This is a single-page HTML application that generates Mermaid diagrams from natural language descriptions. The application is contained entirely within `start.html` and uses:

- **Frontend**: Pure HTML/CSS/JavaScript (no build system or framework)
- **Diagram Rendering**: Mermaid.js CDN (v10.6.1)
- **AI Integration**: Supports multiple AI providers:
  - Local rule-based parser (fallback)
  - Ollama integration for local LLM
  - OpenAI API integration

## Key Components

### AI Processing Pipeline
The application processes user descriptions through five AI provider options:
1. **Local Parser**: Rule-based classification using pattern matching (`LocalProvider`)
2. **Ollama**: Local LLM via `/api/generate` endpoint (`OllamaProvider`)
3. **OpenAI**: Cloud API via `/v1/chat/completions` (`OpenAIProvider`)
4. **Claude**: Anthropic API via `/v1/messages` endpoint (`ClaudeProvider`)
5. **DeepSeek**: DeepSeek API via `/v1/chat/completions` endpoint (`DeepSeekProvider`)

### Diagram Generation
Supports 17 different Mermaid diagram types:
- **Flowchart** - Process flows and decision trees
- **Sequence Diagram** - Interactions between actors/objects over time  
- **Class Diagram** - Object-oriented class relationships
- **State Diagram** - State transitions and behaviors
- **Entity Relationship Diagram (ERD)** - Database relationships
- **User Journey** - User experience flows
- **Gantt Chart** - Project timelines and scheduling
- **Pie Chart** - Proportional data representation
- **Quadrant Chart** - 2x2 matrix categorization
- **Requirement Diagram** - Requirements and relationships
- **Gitgraph** - Git branching and merging visualization
- **C4 Diagram** - Software architecture (Context, Container, Component, Code)
- **Mindmap** - Hierarchical concept mapping
- **Timeline** - Chronological events
- **Sankey Diagram** - Flow quantities between nodes
- **XY Chart** - Scatter plots and line charts
- **Block Diagram** - System components and connections

Each diagram type has dedicated generator functions with appropriate Mermaid syntax.

### UI Structure
- Split-panel layout: input (left) and output (right)
- AI provider toggle with configuration panels
- Real-time diagram rendering and code display
- Responsive design with mobile breakpoints

## Export Functionality
- **PNG Export**: High-resolution image export with customizable scaling (1x-4x)
- **PDF Export**: Professional document export with page formatting options
- **Export Options**: Background colors, margins, orientations, quality settings
- **Client-side Processing**: All exports processed locally, no server uploads
- **Dynamic Loading**: jsPDF loaded on-demand for PDF exports

## Development Notes

- Modern build system with Vite for development and production
- ES6 modules with proper import/export structure
- Hot reload development server on port 3000
- All dependencies except jsPDF bundled, jsPDF loaded dynamically
- Secure API key storage with encryption and session options

## Testing

Comprehensive test suite with multiple levels:
- `npm test` - Full end-to-end test suite
- `npm run test:export` - Export functionality testing (browser-based)
- `npm run test:security` - Security features testing (browser-based)
- `npm run test:providers` - AI provider unit tests
- `npm run dev` - Development server with hot reload on http://localhost:3000