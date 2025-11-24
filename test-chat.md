# Chat Testing Guide

## Basic Chat Commands

### Start Chat Session
```bash
# Start chat with all tools enabled
ai-coder chat

# Chat without tools (just conversation)
ai-coder chat --no-tools

# Chat with quick project context
ai-coder chat --context quick

# Use specific model
ai-coder chat --model gpt-4
```

### Chat Commands (while in chat)
- `help` - Show available commands and what you can ask
- `tools` - Show what AI tools are available
- `context` - Show current project information
- `exit` or `quit` - Leave the chat

### Example Conversations

**Code Generation:**
```
🤖 Chat: Create a React component for a user profile card
🤖 Chat: Write a Python function to validate email addresses
🤖 Chat: Generate an Express.js API endpoint for user registration
```

**Code Analysis:**
```
🤖 Chat: Analyze the security of this authentication code
🤖 Chat: Find performance bottlenecks in this database query
🤖 Chat: Explain what this complex algorithm does
```

**Project Help:**
```
🤖 Chat: Analyze my project structure and suggest improvements
🤖 Chat: Help me refactor this messy component
🤖 Chat: Generate documentation for my API
```

### What to Test

1. **Basic Conversation** - Ask simple questions to ensure chat works
2. **Tool Usage** - Request file operations or code analysis
3. **Context Awareness** - Ask AI to analyze your current project
4. **Error Handling** - Try invalid requests and edge cases
5. **Performance** - Test response times and token usage

### Setup Required

Before testing, ensure you have:
```bash
# Set your API key
export OPENAI_API_KEY=your-openai-api-key-here

# Or configure with our setup
ai-coder config --api-key your-key
```

### Troubleshooting

If chat fails:
1. Check API key is set: `ai-coder config --show`
2. Test connection: `ai-coder analyze-project quick`
3. Check internet connection
4. Verify API key permissions and balance