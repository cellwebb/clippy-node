/**
 * 🌅 Modern Vaporwave UI - Clean, Polished Terminal Experience
 * 
 * A refined vaporwave aesthetic that balances retro-futuristic vibes
 * with modern UI/UX principles. Beautiful without being overwhelming!
 */

import chalk from 'chalk';
import { ClippyPersonality } from '../../core/ai/clippy-personality';
import { ClippyToolResult } from '../../types/clippy-chat';

export interface ModernVaporwaveTheme {
  name: string;
  colors: {
    primary: string;     // Electric purple (subdued)
    secondary: string;   // Soft pink  
    accent: string;      // Cyan blue
    success: string;     // Mint green
    warning: string;     // Soft orange
    error: string;       // Coral red
    muted: string;       // Gray
    text: string;        // Clean white
    background: string;  // Dark background
  };
  typography: {
    headings: 'bold' | 'normal';
    borders: 'rounded' | 'sharp' | 'double';
    spacing: 'compact' | 'normal' | 'spacious';
  };
  effects: {
    enabled: boolean;
    subtle: boolean;
    animations: boolean;
  };
}

export class ModernVaporwaveUI {
  private personality: ClippyPersonality;
  private theme: ModernVaporwaveTheme;
  private outputBuffer: string[] = [];
  private lastRenderTime = 0;

  constructor(personality: ClippyPersonality, customTheme?: Partial<ModernVaporwaveTheme>) {
    this.personality = personality;
    this.theme = this.createTheme(customTheme);
  }

  /**
   * 🌅 Clean, simple welcome screen
   */
  async showWelcome(): Promise<void> {
    console.clear();
    
    this.render(this.createWelcomeBanner());
    this.render('\n' + this.createStatusCard());
    this.render('\n');
  }

  /**
   * 🌅 Get clean prompt
   */
  getPrompt(): string {
    return this.color('secondary', '📎 Clippy[vaporwave]> ');
  }

  /**
   * 🌅 Display message with modern styling
   */
  displayMessage(message: string, style: 'info' | 'success' | 'warning' | 'error' | 'highlight' = 'info'): void {
    const styles = {
      info: { icon: '💡', color: 'accent' },
      success: { icon: '✨', color: 'success' },
      warning: { icon: '⚡', color: 'warning' },
      error: { icon: '⚠️', color: 'error' },
      highlight: { icon: '🌟', color: 'secondary' }
    };

    const { icon, color } = styles[style];
    const paddedMessage = this.padMessage(message, 54);
    
    this.render('\n' + this.createBox(paddedMessage, icon, color as keyof ModernVaporwaveTheme['colors']));
  }

  /**
   * 🌅 Display tool result
   */
  displayToolResult(result: ClippyToolResult): void {
    this.render('\n' + this.createSeparator('OPERATION RESULT', 'primary'));
    
    if (result.success) {
      if (result.clippyMessage) {
        this.displayMessage(result.clippyMessage, 'success');
      }
      
      if (result.explanation) {
        this.render('\n' + this.color('muted', '    📝 Analysis:'));
        this.render('\n' + this.color('text', this.padMessage(result.explanation, 52)));
      }
      
      if (result.nextSteps && result.nextSteps.length > 0) {
        this.render('\n' + this.color('muted', '    🎯 Next Steps:'));
        result.nextSteps.forEach((step, i) => {
          this.render('\n' + this.color('text', `      ${i + 1}. ${step}`));
        });
      }
    } else {
      this.displayMessage(result.error || 'Operation failed', 'error');
    }
    
    this.render('\n' + this.createSeparator('', 'muted'));
  }

  /**
   * 🌅 Display clean progress
   */
  displayProgress(current: number, total: number, label: string): void {
    const percentage = Math.floor((current / total) * 100);
    const barLength = 20;
    const filledLength = Math.floor((current / total) * barLength);
    
    const filled = '━'.repeat(filledLength);
    const empty = '╸'.repeat(barLength - filledLength);
    
    const progressBar = this.color('secondary', filled) + this.color('muted', empty);
    
    // Clear previous progress line if it exists
    process.stdout.write('\r\x1b[K');
    process.stdout.write(`\n    ${this.color('accent', label)}: [${progressBar}] ${this.color('text', `${percentage}%`)}`);
    
    if (current === total) {
      this.render('\n');
    }
  }

  /**
   * 🌅 Display code with syntax highlighting
   */
  displayCode(code: string, language?: string): void {
    this.render('\n' + this.createSeparator(language?.toUpperCase() || 'CODE', 'accent'));
    
    const lines = code.split('\n');
    const maxLineNum = lines.length.toString().length;
    
    lines.forEach((line, i) => {
      const lineNum = (i + 1).toString().padStart(maxLineNum, ' ');
      const highlighted = this.highlightCodeLine(line);
      this.render(`    ${this.color('muted', lineNum)} │ ${highlighted}`);
    });
    
    this.render('\n' + this.createSeparator('', 'muted'));
  }

  /**
   * 🌅 Display clean table
   */
  displayTable(data: Array<Record<string, string>>, headers?: string[]): void {
    if (data.length === 0) return;
    
    const tableHeaders = headers || Object.keys(data[0]);
    const colWidths = this.calculateColumnWidths(data, tableHeaders);
    
    this.render('\n' + this.createTableHeader(tableHeaders, colWidths));
    
    data.forEach(row => {
      const cells = tableHeaders.map(header => (row[header] || '').padEnd(colWidths[header]));
      this.render(`    │ ${cells.join(' │ ')} │`);
    });
    
    this.render('\n' + this.createTableFooter(colWidths));
  }

  /**
   * 🌅 Display thinking indicator
   */
  showThinking(message = 'Thinking...'): void {
    const indicators = ['⚡', '🌟', '✨', '💫'];
    let i = 0;
    
    const interval = setInterval(() => {
      process.stdout.write(`\r${this.color('accent', indicators[i])} ${message}`);
      i = (i + 1) % indicators.length;
    }, 300);
    
    // Store interval ID to clear later
    (this as any).thinkingInterval = interval;
  }

  /**
   * 🌅 Stop thinking indicator
   */
  stopThinking(): void {
    if ((this as any).thinkingInterval) {
      clearInterval((this as any).thinkingInterval);
      process.stdout.write('\r\x1b[K'); // Clear line
      delete (this as any).thinkingInterval;
    }
  }

  /**
   * 🌅 Simple separator
   */
  private createSeparator(title: string, color: keyof ModernVaporwaveTheme['colors']): string {
    const width = 60;
    if (!title) {
      return this.color(color, '─'.repeat(width));
    }
    
    const padding = Math.floor((width - title.length - 4) / 2);
    const line = '─'.repeat(Math.max(0, padding));
    return this.color(color, `${line} ${title} ${line}`);
  }

  /**
   * 🌅 Create welcome banner
   */
  private createWelcomeBanner(): string {
    const title = this.color('primary', '╭─────────────────────────────────────────────────────────╮');
    const subtitle = this.color('secondary', '│                 📎 Modern Clippy AI                    │');
    const tagline = this.color('accent', '│           Vaporwave-Powered Coding Assistant            │');
    const footer = this.color('muted', '╰─────────────────────────────────────────────────────────╯');
    
    return `${title}\n${subtitle}\n${tagline}\n${footer}`;
  }

  /**
   * 🌅 Create status card
   */
  private createStatusCard(): string {
    const status = [
      '✨ Vaporwave Mode: Active',
      '🚀 Performance: Optimized', 
      '📊 Ready to Assist'
    ];
    
    const lines = status.map(s => this.color('text', `│  ${s}`)).join('\n');
    
    return this.color('muted', `╭─ System Status ─╮\n${lines}\n${this.color('muted', '╰────────────────╯')}`);
  }

  /**
   * 🌅 Create styled box
   */
  private createBox(content: string, icon: string, color: keyof ModernVaporwaveTheme['colors']): string {
    const borderColor = color === 'error' ? 'error' : 'muted';
    const lines = content.split('\n');
    
    const top = this.color(borderColor, `╭─ ${icon} ─${'─'.repeat(56 - icon.length)}╮`);
    const bottom = this.color(borderColor, '╰─────────────────────────────────────────────────────────────╯');
    
    const middle = lines.map(line => 
      this.color(borderColor, `│ ${this.color('text', line.padEnd(55))} │`)
    ).join('\n');
    
    return `${top}\n${middle}\n${bottom}`;
  }

  /**
   * 🌅 Simple code highlighting
   */
  private highlightCodeLine(line: string): string {
    return line
      .replace(/\b(function|const|let|var|return|if|else|for|while|class|import|export|async|await)\b/g, 
        this.color('accent', '$1'))
      .replace(/\b(true|false|null|undefined)\b/g, 
        this.color('secondary', '$1'))
      .replace(/('.*?'|".*?"|`.*?`)/g, 
        this.color('success', '$1'))
      .replace(/\/\/.*$/g, 
        this.color('muted', '$&'));
  }

  /**
   * 🌅 Calculate table column widths
   */
  private calculateColumnWidths(data: Array<Record<string, string>>, headers: string[]): Record<string, number> {
    const widths: Record<string, number> = {};
    
    headers.forEach(header => {
      widths[header] = Math.max(
        header.length,
        ...data.map(row => (row[header] || '').length)
      );
    });
    
    return widths;
  }

  /**
   * 🌅 Create table header
   */
  private createTableHeader(headers: string[], widths: Record<string, number>): string {
    const headerCells = headers.map(h => this.color('accent', h.padEnd(widths[h])));
    const separator = headers.map(h => '─'.repeat(widths[h])).join('─┼─');
    
    return (
      `    ╭─${'─'.repeat(headers.length * 11 - 3)}─╮\n` +
      `    │ ${headerCells.join(' │ ')} │\n` +
      `    ├─${separator}─┤`
    );
  }

  /**
   * 🌅 Create table footer
   */
  private createTableFooter(widths: Record<string, number>): string {
    const totalWidth = Object.values(widths).reduce((a, b) => a + b + 3, 0);
    const footerWidth = Math.max(0, totalWidth - 3); // Ensure we don't get negative
    return `    ╰─${'─'.repeat(footerWidth)}─╯`;
  }

  /**
   * 🌅 Pad message for box
   */
  private padMessage(message: string, width: number): string {
    const words = message.split(' ');
    const lines: string[] = [];
    let currentLine = '';
    
    words.forEach(word => {
      if ((currentLine + ' ' + word).length <= width) {
        currentLine += (currentLine ? ' ' : '') + word;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    });
    
    if (currentLine) lines.push(currentLine);
    return lines.join('\n');
  }

  /**
   * 🌅 Color helper
   */
  private color(colorName: keyof ModernVaporwaveTheme['colors'], text: string): string {
    return chalk.hex(this.theme.colors[colorName])(text);
  }

  /**
   * 🌅 Render with rate limiting
   */
  private render(text: string): void {
    this.outputBuffer.push(text);
    
    // Simple rate limiting to prevent overwhelming the terminal
    const now = Date.now();
    if (now - this.lastRenderTime > 16) { // ~60fps
      process.stdout.write(this.outputBuffer.join(''));
      this.outputBuffer = [];
      this.lastRenderTime = now;
    }
  }

  /**
   * 🌅 Create theme
   */
  private createTheme(customTheme?: Partial<ModernVaporwaveTheme>): ModernVaporwaveTheme {
    const defaultTheme: ModernVaporwaveTheme = {
      name: 'Modern Vaporwave',
      colors: {
        primary: '#8B5CF6',     // Subdued purple
        secondary: '#EC4899',   // Soft pink  
        accent: '#06B6D4',      // Cyan blue
        success: '#10B981',     // Mint green
        warning: '#F59E0B',     // Soft orange
        error: '#EF4444',       // Coral red
        muted: '#6B7280',       // Gray
        text: '#F3F4F6',        // Clean white
        background: '#111827'   // Dark background
      },
      typography: {
        headings: 'bold',
        borders: 'rounded',
        spacing: 'normal'
      },
      effects: {
        enabled: true,
        subtle: true,
        animations: false
      }
    };

    return { ...defaultTheme, ...customTheme };
  }

  /**
   * 🌅 Get current theme
   */
  getTheme(): ModernVaporwaveTheme {
    return this.theme;
  }

  /**
   * 🌅 Update theme
   */
  updateTheme(updates: Partial<ModernVaporwaveTheme>): void {
    this.theme = { ...this.theme, ...updates };
  }
}

export default ModernVaporwaveUI;