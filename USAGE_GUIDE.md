# 📎 Clippy AI Assistant - Usage Guide

## 🚀 Quick Start

### 1. Set Up Your API Key
```bash
export OPENAI_API_KEY="your-openai-api-key-here"
```

### 2. Start Chatting
```bash
# Best for development (watches for changes)
npm run dev

# Quick start
npm start
npm run chat

# Simple dev mode (build + start)
npm run dev:simple
```

## 🗣️ Chat Interface

Once you're in chat, you can talk to Clippy naturally:

```
📎 Clippy: Hello! I'm Clippy, your AI coding assistant!

You: Help me create a React component for a user profile
📎 Clippy: 📎 It looks like you're trying to create a React component! That's a mighty fine choice! Let me generate a modern, TypeScript-enhanced component for you...

You: Can you explain what this function does?
📎 Clippy: 📎 Let me take a closer look at that for you... (analyzes your code)

You: Find and fix the bug in my auth code
📎 Clippy: 👀📎 I see you're dealing with a tricky bug! Let me analyze your authentication code and suggest the best fixes...
```

## ⚡ Quick Commands

For common tasks, you can use quick commands without entering chat:

```bash
# Generate code
npm run clippy-cli-simple.js generate component UserProfile
npm run clippy-cli-simple.js generate api-service UsersAPI

# Fix bugs
npm run clippy-cli-simple.js fix auth.ts
npm run clippy-cli-simple.js fix ./src/utils/

# Analyze code
npm run clippy-cli-simple.js analyze
npm run clippy-cli-simple.js analyze ./src/components/

# Refactor
npm run clippy-cli-simple.js refactor ./src/legacy-code.js

# Generate documentation
npm run clippy-cli-simple.js docs ./src/
```

## 🎛️ Chat Commands

When in chat mode, you can use these special commands:

- `help` - Show available commands
- `tools` - List all available tools
- `context` - Show current project context
- `status` - Show Clippy's current status and mood
- `clear` - Clear the screen
- `mood` - Change Clippy's personality mood
- `exit` - End the chat session

## 🔧 Development Workflows

### Chat-First Development (Recommended)
```bash
# Start the development server
npm run dev

# Make changes to your code in src/
# Clippy will auto-rebuild and restart

# Have natural conversations about your code
You: "Refactor this component to use hooks"
You: "Add TypeScript types to this file"
You: "Generate unit tests for the user service"
```

### Quick Command Workflows
```bash
# Rapid prototyping
npm run clippy-cli-simple.js generate component Dashboard
npm run clippy-cli-simple.js generate service Analytics
npm run clippy-cli-simple.js generate class User

# Debugging
npm run clippy-cli-simple.js fix --debug --verbose api.ts
npm run clippy-cli-simple.js analyze --deep ./src/

# Documentation
npm run clippy-cli-simple.js docs --format markdown --output ./docs/
```

## 📎 Clippy Features

### 🔍 Code Analysis
- Language detection and framework identification
- Complexity estimation and quality scoring
- Dependency analysis and recommendations
- Best practices suggestions

### 🛠️ Code Generation
- React/TypeScript components
- API services and classes
- Unit tests and documentation
- Boilerplate and scaffold code

### 🐛 Bug Fixing
- Error detection and diagnosis
- Automatic fixes for common issues
- Refactoring suggestions
- Performance optimization

### 📚 Learning & Context
- Remembers your coding preferences
- Adapts to your project structure
- Provides context-aware suggestions
- Learns from your conversations

## 🎨 Personality Settings

Clippy's personality can be customized in your configuration:

- **Enthusiasm Level**: subtle | enthusiastic | full-paperclip
- **Nostalgia Level**: modern | classic | enhanced  
- **Pun Frequency**: rare | occasional | paperclip-master
- **Conversation Style**: concise | detailed | tutorial

## 💡 Pro Tips

1. **Always set your API key** first for the best experience
2. **Use dev mode** for active development - it auto-rebuilds
3. **Be specific** in your requests for better results
4. **Use context commands** to help Clippy understand your project
5. **Start with chat** for complex tasks, use quick commands for simple ones

## 🆘 Getting Help

- In chat: type `help`
- Examples: run `npm run examples`
- Issues: check your OPENAI_API_KEY is valid
- Performance: use concise mode for faster responses

---

📎 "It looks like you're ready to code! I'm practically paperclip-shaped with excitement!" 📎