/**
 * 📎 Gemini-Style Chat UI - Clean, Normal Chat Interface
 * 
 * Simple, clean chat interface like gemini-cli or other popular AI CLI tools
 * Just with nice vaporwave-themed coloring
 */

import chalk from 'chalk';
import { ClippyPersonality } from '../../core/ai/clippy-personality';

export class GeminiStyleUI {
  private personality: ClippyPersonality;
  private theme = {
    user: '#3B82F6',      // Blue
    assistant: '#8B5CF6',  // Purple (vaporwave!)
    system: '#6B7280',     // Gray
    accent: '#EC4899',     // Pink
    highlight: '#06B6D4',  // Cyan
    error: '#EF4444',      // Red
    timestamp: '#9CA3AF'  // Light gray
  };

  constructor(personality: ClippyPersonality) {
    this.personality = personality;
  }

  /**
   * 📎 Simple welcome - just like a normal CLI tool
   */
  showWelcome(): void {
    console.clear();
    console.log('');
    console.log(chalk.hex(this.theme.accent).bold('📎 Clippy AI Assistant')); 
    console.log(chalk.gray('Type your message and press Enter. Type "exit" to quit.'));
    console.log('');
  }

  /**
   * 📎 Display user message - simple and clean
   */
  displayUserMessage(message: string): void {
    console.log('');
    console.log(chalk.hex(this.theme.user).bold('You: ') + message);
  }

  /**
   * 📎 Start assistant response - clean and simple
   */
  startAssistantResponse(): void {
    process.stdout.write(chalk.hex(this.theme.assistant).bold('Clippy: '));
  }

  /**
   * 📎 Stream assistant token - normal streaming
   */
  streamAssistantToken(token: string): void {
    process.stdout.write(chalk.hex(this.theme.assistant)(token));
  }

  /**
   * 📎 End assistant response
   */
  endAssistantResponse(): void {
    console.log('');
  }

  /**
   * 📎 Show thinking indicator - simple
   */
  showThinking(): void {
    process.stdout.write(chalk.hex(this.theme.assistant).bold('Clippy: ') + chalk.gray('thinking...'));
  }

  /**
   * 📎 Stop thinking indicator
   */
  stopThinking(): void {
    process.stdout.write('\r' + ' '.repeat(20) + '\r');
  }

  /**
   * 📎 Display system info - minimal
   */
  displaySystemInfo(message: string): void {
    console.log('');
    console.log(chalk.hex(this.theme.system).italic(message));
    console.log('');
  }

  /**
   * 📎 Display error - clean
   */
  displayError(message: string): void {
    console.log('');
    console.log(chalk.hex(this.theme.error)('Error: ') + message);
    console.log('');
  }

  /**
   * 📎 Get prompt
   */
  getPrompt(): string {
    return chalk.hex(this.theme.assistant).bold('You: ');
  }

  /**
   * 📎 Display help - like normal CLI tools
   */
  displayHelp(): void {
    console.log('');
    console.log(chalk.hex(this.theme.accent).bold('Commands:'));
    console.log(chalk.hex(this.theme.assistant)('  help     ') + chalk.gray('Show this help message'));
    console.log(chalk.hex(this.theme.assistant)('  clear    ') + chalk.gray('Clear the terminal'));
    console.log(chalk.hex(this.theme.assistant)('  exit     ') + chalk.gray('Exit the chat'));
    console.log('');
  }

  /**
   * 📎 Clean farewell
   */
  displayFarewell(): void {
    console.log('');
    console.log(chalk.hex(this.theme.accent)('Goodbye! Thanks for using Clippy AI ') + this.theme.accent);
    console.log('');
  }

  /**
   * 📎 Clean the screen
   */
  clear(): void {
    console.clear();
  }

  /**
   * 📎 Display simple status
   */
  displayStatus(config?: any): void {
    console.log('');
    console.log(chalk.hex(this.theme.accent).bold('Status:'));
    console.log(chalk.hex(this.theme.assistant)('  Mode:     ') + (config?.professionalMode || 'Professional'));
    console.log(chalk.hex(this.theme.assistant)('  Vaporwave: ') + (config?.useVaporwave ? 'Enabled' : 'Disabled'));
    console.log('');
  }
}

export default GeminiStyleUI;