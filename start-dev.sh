#!/bin/bash

# AI Coding Agent Development Setup

echo "📎 AI Coding Agent - Development Mode"
echo "======================================"

# Build the project
echo "🔨 Building project..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi

echo "✅ Build successful!"

# Check if API key is set
if [ -z "$OPENAI_API_KEY" ]; then
    echo ""
    echo "⚠️  OPENAI_API_KEY environment variable not set"
    echo ""
    echo "To set up your API key:"
    echo "1. Run: ai-coder config"
    echo "2. Or: export OPENAI_API_KEY=your-key-here"
    echo "3. Or: create .env file with OPENAI_API_KEY=your-key"
    echo ""
fi

# Show config
echo ""
echo "📊 Current Configuration:"
node dist/cli/index.js config --show

echo ""
echo "🚀 Ready to use! Try these commands:"
echo "  ai-coder generate 'React component'"
echo "  ai-coder analyze 'security issues' --file ./src/app.js"
echo "  ai-coder refactor 'improve performance' --directory ./src"
echo "  ai-coder docs 'API documentation' --input ./src --output ./docs.md"