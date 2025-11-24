#!/bin/bash
# Install Ink dependencies for Frutiger Aero Terminal UI

echo "🌊 Installing Ink for React-based terminal UI..."
npm install ink @types/ink react react-dom

echo "📎 Adding additional terminal UI packages..."
npm install chalk figlet cli-spinners boxen

echo "✨ Installing animation and gradient utilities..."
npm install gradient-string ansi-escapes wrap-ansi

echo "🌅 Frutiger Aero dependencies installed successfully!"