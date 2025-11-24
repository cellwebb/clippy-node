/**
 * 📎 Bordered Chat UI - Modern chat interface with borders
 * 
 * Like WhatsApp/Discord/Slack - each message in its own bordered box,
 * with a nice conversation pane border
 */

import chalk from 'chalk';
import { ClippyPersonality } from '../../core/ai/clippy-personality';

export class BorderedChatUI {
  private personality: ClippyPersonality;
  private theme = {
    user: '#3B82F6',        // Blue
    assistant: '#8B5CF6',    // Purple (vaporwave!)
    system: '#6B7280',       // Gray
    accent: '#EC4899',       // Pink
    highlight: '#06B6D4',    // Cyan
    border: '#4B5563',       // Dark gray
    background: '#1F2937',   // Dark background
    text: '#F3F4F6',        // Light text
    timestamp: '#9CA3AF',    // Light gray
    error: '#EF4444'         // Red
  };

  constructor(personality: ClippyPersonality) {
    this.personality = personality;
  }

  /**
   * 📎 Show welcome with bordered conversation pane
   */
  showWelcome(): void {
    console.clear();
    this.drawConversationBorder();
    this.drawWelcomeMessage();
    this.drawBottomBorder();
  }

  /**
   * 📎 Display user message in bordered box
   */
  displayUserMessage(message: string): void {
    this.drawMessageBox(message, 'user');
  }

  /**
   * 📎 Start assistant response
   */
  startAssistantResponse(): void {
    // Start a new assistant message box without timestamp (will be added when complete)
    process.stdout.write('\n');
    this.drawMessageHeader('assistant', false);
  }

  /**
   * 📎 Stream assistant token inside message box
   */
  streamAssistantToken(token: string): void {
    process.stdout.write(chalk.hex(this.theme.text)(token));
  }

  /**
   * 📎 End assistant response and close box
   */
  endAssistantResponse(): void {
    this.closeMessageBorder();
    process.stdout.write('\n');
  }

  /**
   * 📎 Show thinking indicator in the conversation pane
   */
  showThinking(): void {
    const timestamp = this.getTimestamp();
    const thinkingText = `${timestamp}📎 Clippy: ${chalk.hex(this.theme.text)('thinking...')}${' '.repeat(10)}`;
    
    // Clear previous thinking line
    process.stdout.write('\r' + ' '.repeat(60));
    process.stdout.write(`\r${thinkingText}`);
  }

  /**
   * 📎 Stop thinking indicator
   */
  stopThinking(): void {
    process.stdout.write('\r' + ' '.repeat(60) + '\r');
  }

  /**
   * 📎 Display system info as a notification
   */
  displaySystemInfo(message: string): void {
    this.drawNotification(message);
  }

  /**
   * 📎 Display error as notification
   */
  displayError(message: string): void {
    this.drawErrorNotification(message);
  }

  /**
   * 📎 Get prompt
   */
  getPrompt(): string {
    return chalk.hex(this.theme.user).bold('You: ');
  }

  /**
   * 📎 Display help as notification
   */
  displayHelp(): void {
    const helpText = `Commands: • help - Show this message • clear - Clear terminal • exit - Quit`;
    this.drawNotification(helpText);
  }

  /**
   * 📎 Clean farewell
   */
  displayFarewell(): void {
    this.drawNotification('Goodbye! Thanks for using Clippy AI 📎');
  }

  /**
   * 📎 Clear and redraw borders
   */
  clear(): void {
    console.clear();
    this.drawConversationBorder();
  }

  /**
   * 📎 Display status as notification
   */
  displayStatus(config?: any): void {
    const statusText = `Status: Mode: ${config?.professionalMode || 'Professional'} | Vaporwave: ${config?.useVaporwave ? 'On' : 'Off'}`;
    this.drawNotification(statusText);
  }

  // 📎 Private border drawing methods

  private drawConversationBorder(): void {
    const width = 70;
    const topBorder = chalk.hex(this.theme.border)('┌' + '─'.repeat(width - 2) + '┐');
    console.log(topBorder);
    
    // Add some spacing inside
    const emptyLine = chalk.hex(this.theme.border)('│' + ' '.repeat(width - 2) + '│');
    console.log(emptyLine);
  }

  private drawBottomBorder(): void {
    const width = 70;
    const bottomBorder = chalk.hex(this.theme.border)('└' + '─'.repeat(width - 2) + '┘');
    console.log(bottomBorder);
  }

  private drawWelcomeMessage(): void {
    const welcome = chalk.hex(this.theme.accent).bold('📎 Clippy AI Assistant');
    const subtitle = chalk.hex(this.theme.text)('Type your message and press Enter. Type "help" for commands.');
    
    const welcomePadding = Math.max(0, 66 - welcome.length - 2);
    const subtitlePadding = Math.max(0, 66 - subtitle.length - 2);
    const welcomeLine = chalk.hex(this.theme.border)('│ ') + welcome + ' '.repeat(welcomePadding) + chalk.hex(this.theme.border)(' │');
    const subtitleLine = chalk.hex(this.theme.border)('│ ') + subtitle + ' '.repeat(subtitlePadding) + chalk.hex(this.theme.border)(' │');
    const spacerLine = chalk.hex(this.theme.border)('│' + ' '.repeat(68) + '│');
    
    console.log(spacerLine);
    console.log(welcomeLine);
    console.log(subtitleLine);
    console.log(spacerLine);
  }

  private drawMessageBox(message: string, type: 'user' | 'assistant'): void {
    const timestamp = this.getTimestamp();
    const sender = type === 'user' ? 'You' : 'Clippy';
    const senderColor = type === 'user' ? this.theme.user : this.theme.assistant;
    
    this.drawMessageHeader(type, true);
    
    // Wrap message to fit in box
    const maxWidth = 64;
    const lines = this.wrapMessage(message, maxWidth);
    
    lines.forEach(line => {
      const paddingCount = Math.max(0, maxWidth - line.length);
      const messageLine = chalk.hex(this.theme.border)('│ ') + chalk.hex(this.theme.text)(line) + ' '.repeat(paddingCount) + chalk.hex(this.theme.border)(' │');
      console.log(messageLine);
    });
    
    this.closeMessageBorder();
    console.log('');
  }

  private drawMessageHeader(type: 'user' | 'assistant', showTimestamp: boolean): void {
    const timestamp = showTimestamp ? this.getTimestamp() : '';
    const sender = type === 'user' ? 'You' : 'Clippy';
    const icon = type === 'user' ? '👤' : '📎';
    const senderColor = type === 'user' ? this.theme.user : this.theme.assistant;
    
    let headerContent = `${icon} ${sender}`;
    if (showTimestamp) {
      headerContent = `${timestamp}${headerContent}`;
    }
    
    const headerLength = headerContent.length;
    const remainingWidth = 68 - headerLength;
    const paddingCount = Math.max(0, remainingWidth - 2);
    
    const headerLine = chalk.hex(this.theme.border)('│ ') + 
                       chalk.hex(senderColor)(headerContent) + 
                       ' '.repeat(paddingCount) + 
                       chalk.hex(this.theme.border)(' │');
    console.log(headerLine);
  }

  private closeMessageBorder(): void {
    const bottomBorder = chalk.hex(this.theme.border)('├' + '─'.repeat(68) + '┤');
    console.log(bottomBorder);
  }

  private drawNotification(message: string): void {
    const maxWidth = 66;
    const icon = '📎';
    const paddingCount = Math.max(0, maxWidth - message.length - 3);
    const notificationLine = chalk.hex(this.theme.border)('│ ') + 
                            chalk.hex(this.theme.accent)(icon) + ' ' + 
                            chalk.hex(this.theme.text)(message) + 
                            ' '.repeat(paddingCount) + 
                            chalk.hex(this.theme.border)(' │');
    
    console.log(notificationLine);
    console.log(chalk.hex(this.theme.border)('└' + '─'.repeat(68) + '┘'));
  }

  private drawErrorNotification(message: string): void {
    const maxWidth = 66;
    const icon = '❌';
    const paddingCount = Math.max(0, maxWidth - message.length - 3);
    const errorLine = chalk.hex(this.theme.border)('│ ') + 
                    chalk.hex(this.theme.error)(icon) + ' ' + 
                    chalk.hex(this.theme.error)(message) + 
                    ' '.repeat(paddingCount) + 
                    chalk.hex(this.theme.border)(' │');
    
    console.log(errorLine);
    console.log(chalk.hex(this.theme.border)('└' + '─'.repeat(68) + '┘'));
  }

  private wrapMessage(message: string, maxWidth: number): string[] {
    const words = message.split(' ');
    const lines: string[] = [];
    let currentLine = '';
    
    words.forEach(word => {
      if ((currentLine + ' ' + word).length <= maxWidth) {
        currentLine += (currentLine ? ' ' : '') + word;
      } else {
        if (currentLine) {
          lines.push(currentLine);
        }
        currentLine = word;
      }
    });
    
    if (currentLine) {
      lines.push(currentLine);
    }
    
    return lines;
  }

  private getTimestamp(): string {
    const time = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    
    return chalk.hex(this.theme.timestamp)(`[${time}] `);
  }
}

export default BorderedChatUI;