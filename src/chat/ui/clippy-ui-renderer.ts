/**
 * 📎 Clippy UI Renderer - Beautiful Terminal Interface with Nostalgic Office Charm!
 * 
 * This handles all the visual aspects of Clippy's interface:
 * - Color schemes inspired by Microsoft Office (97-2003 era)
 * - Paperclip animations and visual feedback
 * - Clean, readable chat display system
 * - Contextual highlighting and formatting
 */

import chalk from 'chalk';
import { ClippyPersonality } from '../../core/ai/clippy-personality';
import { ClippyToolResult } from '../../types/clippy-chat';

export interface ClippyUITheme {
  name: string;
  colors: {
    primary: string;
    accent: string;
    highlight: string;
    paper: string;
    text: string;
    success: string;
    warning: string;
    error: string;
    thinking: string;
  };
  animations: {
    typing: string[];
    working: string[];
    success: string[];
    thinking: string[];
  };
  icons: {
    paperclip: string;
    success: string;
    working: string;
    thinking: string;
    tool: string;
    insight: string;
  };
}

export class ClippyUIRenderer {
  private personality: ClippyPersonality;
  private currentTheme: ClippyUITheme;
  private animationTimer?: NodeJS.Timeout;
  private currentAnimation = 0;

  constructor(personality: ClippyPersonality) {
    this.personality = personality;
    this.currentTheme = this.selectTheme();
  }

  /**
   * 📎 Show Clippy's professional welcome screen
   */
  async showClippyWelcome(): Promise<void> {
    console.clear();
    
    // Professional Microsoft-style welcome screen
    console.log(chalk.hex(this.currentTheme.colors.primary)(`
    ╔═══════════════════════════════════════════════════════════════════════════════╗
    ║                                                                               ║
    ║    📎  CLIPPY AI CODING ASSISTANT - OFFICIAL MICROSOFT EDITION  📎            ║
    ║                                                                               ║
    ║    Professional-grade AI assistance powered by Microsoft excellence           ║
    ║    Combining trusted reliability with expert coding capabilities               ║
    ║                                                                               ║
    ║    🏢 Enterprise Ready  🎓 Structured Guidance  🔧 Technical Excellence       ║
    ║                                                                               ║
    ╚═══════════════════════════════════════════════════════════════════════════════╝
    `));

    console.log(chalk.hex(this.currentTheme.colors.accent)('    📎 I\'m practically paperclip-shaped with professional excitement!'));
    console.log(chalk.hex(this.currentTheme.colors.text)('    🏛️ Microsoft-quality assistance for your development journey\n'));
    
    // Professional status bar
    this.displayProfessionalStatus();
  }

  /**
   * 📎 Display professional status bar
   */
  private displayProfessionalStatus(): void {
    const statusItems = [
      '✓ Professional Mode Active',
      '✓ Enterprise Security Enabled', 
      '✓ Technical Depth: Detailed',
      '✓ Proactive Guidance: Ready'
    ];
    
    console.log(chalk.hex(this.currentTheme.colors.paper)('    📊 Professional Status:'));
    statusItems.forEach(item => {
      console.log(chalk.hex(this.currentTheme.colors.text)(`       ${item}`));
    });
    console.log('');
  }

  /**
   * 📎 Get the chat prompt with current styling
   */
  getPrompt(): string {
    const promptColor = chalk.hex(this.currentTheme.colors.accent);
    return promptColor('📎 Clippy: ');
  }

  /**
   * 📎 Display a professional Clippy message with structured formatting
   */
  displayClippyMessage(message: string, style: 'enthusiastic' | 'helpful' | 'technical' | 'official' | 'humorous' | 'concerned'): void {
    const color = this.getStyleColor(style);
    const icon = this.getIconForStyle(style);
    const spacer = this.getMessageSpacing(style);
    
    // Professional message formatting
    if (style === 'official') {
      this.displayOfficialMessage(message, icon, color);
    } else {
      console.log('');
      console.log(color(`${spacer}${icon} ${message}`));
    }
  }

  /**
   * 📎 Display official/formatted message with structure
   */
  private displayOfficialMessage(message: string, icon: string, color: any): void {
    console.log('');
    console.log(color(`┌─ 📎 Official Response ────────┐`));
    console.log(color(`│`));
    
    // Word wrap for long messages
    const maxLength = 45;
    const words = message.split(' ');
    let currentLine = '';
    
    words.forEach(word => {
      if ((currentLine + word).length <= maxLength) {
        currentLine += (currentLine ? ' ' : '') + word;
      } else {
        if (currentLine) {
          const paddedLine = currentLine.padEnd(Math.max(0, maxLength));
          console.log(color(`│  ${paddedLine} │`));
        }
        currentLine = word;
      }
    });
    
    if (currentLine) {
      const paddedLine = currentLine.padEnd(Math.max(0, maxLength));
      console.log(color(`│  ${paddedLine} │`));
    }
    
    console.log(color(`│`));
    console.log(color(`└─────────────────────────────────┘`));
    console.log('');
  }

  /**
   * 📎 Display real-time token streaming
   */
  displayToken(token: string): void {
    process.stdout.write(chalk.hex(this.currentTheme.colors.text)(token));
  }

  /**
   * 📎 Display an Office reference with nostalgic styling
   */
  displayOfficeReference(reference: string): void {
    console.log(chalk.hex(this.currentTheme.colors.paper)(`   (${reference})`));
  }

  /**
   * 📎 Display paperclip animation
   */
  displayAnimation(animation: string): void {
    process.stdout.write(chalk.hex(this.currentTheme.colors.accent)(animation));
  }

  /**
   * 📎 Display Clippy thinking with animation
   */
  showClippyThinking(): void {
    const thinkingAnimation = this.currentTheme.animations.thinking;
    let frame = 0;
    
    this.animationTimer = setInterval(() => {
      process.stdout.write('\r' + chalk.hex(this.currentTheme.colors.thinking)(thinkingAnimation[frame]));
      frame = (frame + 1) % thinkingAnimation.length;
    }, 200);
  }

  stopThinking(): void {
    if (this.animationTimer) {
      clearInterval(this.animationTimer);
      process.stdout.write('\r');
    }
  }

  /**
   * 📎 Display tool operation start
   */
  displayToolStart(toolName: string, explanation: string): void {
    this.stopThinking();
    console.log('');
    console.log(chalk.hex(this.currentTheme.colors.accent)(`  🔧 ${this.currentTheme.icons.tool} Using ${toolName}`));
    if (explanation) {
      console.log(chalk.hex(this.currentTheme.colors.text)(`     ${explanation}`));
    }
  }

  /**
   * 📎 Display tool operation progress
   */
  displayToolProgress(progress: string, style: 'thinking' | 'working' = 'working'): void {
    const prefix = style === 'thinking' ? this.currentTheme.icons.thinking : this.currentTheme.icons.working;
    console.log(chalk.hex(this.currentTheme.colors.text)(`  ${prefix} ${progress}`));
  }

  /**
   * 📎 Display tool operation completion with professional formatting
   */
  displayToolComplete(result: ClippyToolResult): void {
    console.log('');
    this.displayProfessionalSeparator('Operation Complete');
    
    if (result.success) {
      // Professional success display
      console.log(chalk.hex(this.currentTheme.colors.success)(`  ✅ Operation Status: SUCCESS`));
      
      if (result.clippyMessage) {
        console.log(chalk.hex(this.currentTheme.colors.success)(`  📎 ${result.clippyMessage}`));
      }
      
      if (result.explanation) {
        console.log('');
        console.log(chalk.hex(this.currentTheme.colors.text)(`  📝 Professional Analysis:`));
        console.log(chalk.hex(this.currentTheme.colors.text)(`     ${result.explanation}`));
      }
      
      if (result.officeReference) {
        this.displayOfficeReference(result.officeReference);
      }
      
      if (result.nextSteps && result.nextSteps.length > 0) {
        console.log('');
        console.log(chalk.hex(this.currentTheme.colors.highlight)(`  🎯 Recommended Next Steps:`));
        result.nextSteps.forEach((step, index) => {
          console.log(chalk.hex(this.currentTheme.colors.text)(`     ${index + 1}. ${step}`));
        });
      }
    } else {
      // Professional error display
      console.log(chalk.hex(this.currentTheme.colors.error)(`  ❌ Operation Status: FAILED`));
      
      if (result.error) {
        console.log('');
        console.log(chalk.hex(this.currentTheme.colors.error)(`  🔴 Error Details:`));
        console.log(chalk.hex(this.currentTheme.colors.text)(`     ${result.error}`));
      }
      
      if (result.clippyMessage) {
        console.log('');
        console.log(chalk.hex(this.currentTheme.colors.warning)(`  💡 Clippy's Guidance:`));
        console.log(chalk.hex(this.currentTheme.colors.warning)(`     ${result.clippyMessage}`));
      }
    }
    
    console.log('');
    this.displayProfessionalSeparator('End Report');
  }

  /**
   * 📎 Display professional separator line
   */
  private displayProfessionalSeparator(title?: string): void {
    const separator = '═'.repeat(60);
    if (title) {
      const titlePadding = Math.max(0, Math.floor((60 - title.length - 4) / 2));
      const titleLine = `═${'═'.repeat(titlePadding)} ${title} ${'═'.repeat(titlePadding)}═`;
      console.log(chalk.hex(this.currentTheme.colors.primary)(titleLine));
    } else {
      console.log(chalk.hex(this.currentTheme.colors.primary)(separator));
    }
  }

  /**
   * 📎 Display professional header
   */
  displayProfessionalHeader(title: string, subtitle?: string): void {
    console.log('');
    this.displayProfessionalSeparator(title);
    
    if (subtitle) {
      console.log(chalk.hex(this.currentTheme.colors.text)(`  📋 ${subtitle}`));
      console.log('');
    }
  }

  /**
   * 📎 Display professional status report
   */
  displayProfessionalStatusReport(status: Record<string, any>): void {
    this.displayProfessionalHeader('Professional Status Report');
    
    Object.entries(status).forEach(([key, value]) => {
      const formattedKey = key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
      console.log(chalk.hex(this.currentTheme.colors.text)(`  • ${formattedKey}: ${value}`));
    });
    
    console.log('');
  }

  /**
   * 📎 Display thinking status
   */
  displayThinking(thinking: string): void {
    console.log(chalk.hex(this.currentTheme.colors.thinking)(`  🤔 ${thinking}`));
  }

  /**
   * 📎 Display operation completion
   */
  displayComplete(response: string): void {
    console.log('');
    console.log(chalk.hex(this.currentTheme.colors.success)(`  ✨ Complete!`));
  }

  /**
   * 📎 Display error message with Clippy's style
   */
  showError(error: string): void {
    console.log('');
    console.log(chalk.hex(this.currentTheme.colors.error)(`  ❌ Clippy encountered an error:`));
    console.log(chalk.hex(this.currentTheme.colors.text)(`     ${error}`));
    console.log('');
  }

  /**
   * 📎 Display formatted code block
   */
  displayCode(code: string, language?: string): void {
    console.log('');
    console.log(chalk.hex(this.currentTheme.colors.paper)(`  📝 ${language || 'code'}:`));
    
    // Simple syntax highlighting for common patterns
    const highlighted = this.highlightCode(code);
    console.log(chalk.hex(this.currentTheme.colors.text)(highlighted));
    console.log('');
  }

  /**
   * 📎 Display project file structure
   */
  displayFileStructure(structure: any, indent: number = 0): void {
    const indentStr = '  '.repeat(indent);
    
    for (const item of structure) {
      if (item.isDirectory) {
        console.log(chalk.hex(this.currentTheme.colors.accent)(`${indentStr}📁 ${item.name}/`));
        if (item.children) {
          this.displayFileStructure(item.children, indent + 1);
        }
      } else {
        const icon = this.getFileIcon(item.name);
        console.log(chalk.hex(this.currentTheme.colors.text)(`${indentStr}${icon} ${item.name}`));
      }
    }
  }

  /**
   * 📎 Display success message with celebration
   */
  displaySuccess(message: string): void {
    const animation = this.currentTheme.animations.success;
    const frame = animation[Math.floor(Math.random() * animation.length)];
    console.log('');
    console.log(chalk.hex(this.currentTheme.colors.success)(`${frame} ${message}`));
    console.log('');
  }

  // 📎 Private Methods

  private selectTheme(): ClippyUITheme {
    // nostalgia: 'modern' | 'classic' | 'enhanced'
    const themes = {
      classic: {
        name: 'Office 97 Classic',
        colors: {
          primary: '#5C4033',      // Dark tealish-brown from Office 97
          accent: '#0066CC',        // Classic blue
          highlight: '#FFD700',     // Gold
          paper: '#F5F5DC',         // Beige (paper color)
          text: '#2C3E50',          // Dark blue-gray
          success: '#228B22',       // Forest green
          warning: '#FF8C00',       // Dark orange
          error: '#DC143C',         // Crimson
          thinking: '#9370DB'       // Medium purple
        },
        animations: {
          typing: ['📎', '📎.', '📎..', '📎...'],
          working: ['📎⚙️', '📎🔧', '📎💡', '📎⚡'],
          success: ['📎✨', '📎🎉', '📎🎊', '📎⭐'],
          thinking: ['🤔', '🧐', '💭', '📝']
        },
        icons: {
          paperclip: '📎',
          success: '🎉',
          working: '⚙️',
          thinking: '🤔',
          tool: '🔧',
          insight: '💡'
        }
      },
      
      enhanced: {
        name: 'Modern-Nostalgic Blend',
        colors: {
          primary: '#2F4F4F',      // Dark slate gray
          accent: '#4682B4',        // Steel blue
          highlight: '#FFD700',     // Gold
          paper: '#F5F5DC',         // Beige
          text: '#34495E',          // Dark gray-blue
          success: '#27AE60',       // Emerald
          warning: '#F39C12',       // Orange
          error: '#E74C3C',         // Red
          thinking: '#9B59B6'       // Purple
        },
        animations: {
          typing: ['📎', '📎.', '📎..', '📎...'],
          working: ['📎⚙️', '📎🔧', '📎💡', '📎⚡'],
          success: ['📎✨', '📎🎉', '📎🎊', '📎⭐'],
          thinking: ['🤔', '🧐', '💭', '📝']
        },
        icons: {
          paperclip: '📎',
          success: '✨',
          working: '⚙️',
          thinking: '🤔',
          tool: '🔧',
          insight: '💡'
        }
      }
    };

    return themes.enhanced; // Default to enhanced theme
  }

  private getStyleColor(style: string) {
    switch (style) {
      case 'enthusiastic':
        return chalk.hex(this.currentTheme.colors.accent);
      case 'helpful':
        return chalk.hex(this.currentTheme.colors.primary);
      case 'technical':
        return chalk.hex(this.currentTheme.colors.text);
      case 'official':
        return chalk.hex('#2F4F4F').bold; // Professional dark slate gray
      case 'humorous':
        return chalk.hex(this.currentTheme.colors.highlight);
      case 'concerned':
        return chalk.hex(this.currentTheme.colors.warning);
      default:
        return chalk.hex(this.currentTheme.colors.primary);
    }
  }

  private getIconForStyle(style: string): string {
    switch (style) {
      case 'enthusiastic':
        return '📎';
      case 'helpful':
        return '💡';
      case 'technical':
        return '🔧';
      case 'official':
        return '🏛️';
      case 'humorous':
        return '😄';
      case 'concerned':
        return '⚠️';
      default:
        return '📎';
    }
  }

  private getMessageSpacing(style: string): string {
    // Some styles get extra spacing for emphasis
    return (style === 'enthusiastic' || style === 'humorous') ? '  ' : ' ';
  }

  private highlightCode(code: string): string {
    // Simple syntax highlighting for common patterns
    return code
      .replace(/(function|const|let|var|return|if|else|for|while|class|export|import)/g, 
        chalk.hex(this.currentTheme.colors.accent)('$1'))
      .replace(/('.*?'|".*?")/g, 
        chalk.hex(this.currentTheme.colors.highlight)('$1'))
      .replace(/(\/\/.*$)/gm, 
        chalk.hex(this.currentTheme.colors.thinking)('$1'));
  }

  private getFileIcon(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    
    const icons = {
      // Code files
      'js': '📜', 'ts': '📘', 'jsx': '⚛️', 'tsx': '⚛️',
      'py': '🐍', 'java': '☕', 'cpp': '⚙️', 'c': '⚙️',
      'go': '🐹', 'rs': '🦀', 'php': '🐘',
      
      // Web files
      'html': '🌐', 'css': '🎨', 'scss': '🎨', 'less': '🎨',
      
      // Config files
      'json': '📋', 'yaml': '📋', 'yml': '📋',
      'toml': '📋', 'xml': '📋', 'ini': '⚙️',
      
      // Documentation
      'md': '📝', 'txt': '📄', 'pdf': '📕',
      
      // Default
      'default': '📄'
    };
    
    return icons[ext as keyof typeof icons] || icons.default;
  }
}

export default ClippyUIRenderer;