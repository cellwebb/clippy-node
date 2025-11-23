# 📎 AI Coding Agent

A powerful Node.js CLI tool that brings AI-powered code generation, analysis, refactoring, and documentation to your development workflow. Built with TypeScript, featuring direct API integration and intelligent tool calling without heavy SDK dependencies.

## 🚀 Features

- **🤖 AI-Powered Code Generation** - Generate code templates, components, and boilerplate from natural language
- **🔍 Smart Code Analysis** - Detect issues, analyze complexity, and suggest improvements
- **🛠️ Intelligent Refactoring** - AI-assisted code refactoring with automatic updates
- **📚 Documentation Generation** - Generate comprehensive docs, READMEs, and API documentation
- **🔧 Tool-Based Architecture** - Safe, sandboxed tool execution for file operations and code analysis
- **🎯 Provider Agnostic** - Works with OpenAI, Anthropic, and configurable for custom providers
- **⚡ Raw API Integration** - No heavy SDK dependencies, direct HTTP API calls
- **📊 Usage Tracking** - Monitor token usage and tool execution statistics

## 🛠️ Installation

```bash
# Clone the repository
git clone https://github.com/your-org/ai-coding-agent.git
cd ai-coding-agent

# Install dependencies
npm install

# Build the project
npm run build

# Make the CLI globally available (optional)
npm link
```

## ⚙️ Quick Setup

### Method 1: Interactive Setup (Recommended)
```bash
ai-coder config
```

### Method 2: Environment Variables
```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your API key
OPENAI_API_KEY=sk-your-openai-api-key-here

# Show configuration
ai-coder config --show
```

### Method 3: Command Line
```bash
# Set API key
ai-coder config --api-key sk-your-key --provider openai --model gpt-3.5-turbo

# Show current config
ai-coder config --show
```

## 📋 Commands

### Code Generation
```bash
# Generate a React component
ai-coder generate "React component for user profile with avatar and bio"

# Generate API endpoints
ai-coder generate "Express.js API endpoints for user CRUD operations" --file ./api/users.js

# Generate tests
ai-coder generate "Unit tests for authentication service" --file ./tests/auth.test.js
```

### Code Analysis
```bash
# Analyze security issues
ai-coder analyze "potential security vulnerabilities" --file ./src/auth.js

# Analyze performance
ai-coder analyze "performance bottlenecks and optimization opportunities" --directory ./src --recursive

# Code quality review
ai-coder analyze "code quality and best practices violations" --directory ./components --metrics
```

### Code Refactoring
```bash
# Refactor for performance
ai-coder refactor "optimize database queries and add caching" --file ./src/services/user.js

# Update to modern syntax
ai-coder refactor "convert to modern ES6+ syntax and add proper error handling" --directory ./src --recursive

# Dry run first
ai-coder refactor "improve code organization" --directory ./src --dry-run
```

### Documentation Generation
```bash
# Generate API docs
ai-coder docs "comprehensive API documentation" --input ./src --output ./docs/api.md

# Generate README
ai-coder docs "project README with installation and usage instructions" --output ./README.md

# Generate user guide
ai-coder docs "user guide for authentication system" --type guide --input ./src/auth --output ./docs/guide.md
```

### Configuration
```bash
# Interactive setup
ai-coder config

# Show current configuration
ai-coder config --show

# Set specific values
ai-coder config --provider openai --api-key your-key --model gpt-4

# Initialize configuration
ai-coder config --init
```

## 🏗️ Architecture

The AI Coding Agent uses a **tool-based architecture** where the AI doesn't execute code directly, but instead calls specific tools with defined parameters:

```
CLI Command → AI Agent → Tool Calls → File/System Operations
    ↓              ↓           ↓              ↓
User Request  →  AI API  →  Tool Selection  →  Code Changes
```

### Key Components

1. **AI Engine** (`src/core/ai/`) - Direct API integration for OpenAI/Anthropic
2. **Tool System** (`src/tools/`) - File operations, search, and analysis tools
3. **CLI Layer** (`src/cli/`) - Command-line interface and user interactions
4. **Configuration** (`src/core/config.ts`) - Settings and API key management

### Available Tools

- **File Operations**: `read_file`, `write_file`, `list_files`, `delete_file`, `create_directory`
- **Search Tools**: `search_in_files`, `find_files`, `get_file_info`
- **Safety**: All operations are sandboxed with parameter validation

## 🔧 Development

```bash
# Development mode with TypeScript compilation
npm run dev

# Run tests
npm test

# Lint code
npm run lint

# Build for production
npm run build
```

## 📝 Examples

### Generate a Complete Express.js API
```bash
ai-coder generate "Express.js REST API for user management with authentication, validation, and error handling" --file ./api/users.js
```

### Analyze a Codebase for Security Issues
```bash
ai-coder analyze "comprehensive security analysis including SQL injection, XSS, authentication flaws, and input validation" --directory ./src --recursive
```

### Refactor Legacy Code to TypeScript
```bash
ai-coder refactor "convert JavaScript to TypeScript with proper types, interfaces, and modern syntax" --directory ./src --backup
```

### Generate Technical Documentation
```bash
ai-coder docs "complete technical documentation with API reference, architecture overview, and code examples" --input ./src --output ./docs/technical.md --include-examples --include-diagrams
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔐 Security

- API keys are stored locally in `~/.ai-coding-agent/config.json`
- No code execution is performed directly by AI - all operations go through validated tools
- File access is restricted to the current working directory and subdirectories
- All tool calls are logged for auditing

## 🆘 Troubleshooting

### API Key Issues
```bash
# Check your configuration
ai-coder config --show

# Reset and reconfigure
ai-coder config --init
```

### Connection Problems
```bash
# Test your internet connection
curl -I https://api.openai.com/v1/models

# Check if your API key is valid
ai-coder config --api-key your-key --provider openai
```

### Debug Mode
```bash
# Enable debug logging
export AI_CODING_AGENT_LOG_LEVEL=debug
ai-coder generate "test prompt"
```

## 📞 Support

- 📧 Email: support@ai-coding-agent.com
- 💬 Discord: [Join our community](https://discord.gg/ai-coding-agent)
- 🐛 Issues: [GitHub Issues](https://github.com/your-org/ai-coding-agent/issues)

---

Made with ❤️ and 📎 by the AI Coding Agent team