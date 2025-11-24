/**
 * 🌅 Clippy Vaporwave UI - Retro-Futuristic Terminal Experience
 * 
 * A lightweight, nostalgic UI that captures the 90s/2000s vaporwave aesthetic
 * while maintaining modern functionality. Think Windows 95 meets Cyberpunk 2077!
 * 
 * Features:
 * - Vaporwave color palette (purples, pinks, cyans)
 * - Retro chrome text effects
 * - Glitch animations and transitions
 * - Grid patterns and geometric borders
 * - Neon glow effects using chalk
 */

import chalk from 'chalk';
import { ClippyPersonality } from '../../core/ai/clippy-personality';
import { ClippyToolResult } from '../../types/clippy-chat';

export interface VaporwaveColorScheme {
  name: string;
  primary: string;     // Neon purple
  secondary: string;   // Electric pink  
  accent: string;      // Cyan blue
  highlight: string;   // Neon green
  chrome: string;      // Metallic silver
  sunset: string;      // Orange-pink gradient
  grid: string;        // Subtle grid lines
  text: string;        // Off-white for readability
  glitch: string;      // Error red/pink
}

export interface ClippyVaporwaveTheme {
  name: string;
  colors: VaporwaveColorScheme;
  effects: {
    glitch: boolean;
    scanlines: boolean;
    chrome: boolean;
    glow: boolean;
    retroGrid: boolean;
  };
  ascii: {
    title: string;
    borders: string[];
    dividers: string[];
    corners: string[];
    patterns: string[];
  };
}

export class ClippyVaporwaveUI {
  private personality: ClippyPersonality;
  private currentTheme: ClippyVaporwaveTheme;
  private animationFrame = 0;
  private glitchIntensity = 0;

  constructor(personality: ClippyPersonality) {
    this.personality = personality;
    this.currentTheme = this.createVaporwaveTheme();
  }

  /**
   * 🌅 Show Clippy's vaporwave welcome screen
   */
  async showVaporwaveWelcome(): Promise<void> {
    console.clear();
    
    // Retro CRT effect opening
    this.displayCRTEffect();
    
    // Vaporwave title with chrome effect
    this.displayChromeTitle();
    
    // Retro sunset divider
    this.displaySunsetDivider();
    
    // Clippy's retro greeting
    this.displayRetroGreeting();
    
    // Vaporwave status bar
    this.displayVaporwaveStatus();
    
    console.log('');
  }

  /**
   * 🌅 Display chrome-styled title
   */
  private displayChromeTitle(): void {
    const chrome = chalk.hex(this.currentTheme.colors.chrome).bold;
    const primary = chalk.hex(this.currentTheme.colors.primary).bold;
    const accent = chalk.hex(this.currentTheme.colors.accent);
    
    // Create 3D retro effect
    const titleContent = `
    ╔═══════════════════════════════════════════════════════════════════════════════╗
    ║                                                                         ║
    ║  ${primary('██╗      █████╗ ██╗   ██╗███████╗    ███████╗ ██████╗ ██████╗  ██████╗ █████╗')}  ║
    ║  ${primary('██║     ██╔══██╗██║   ██║██╔════╝    ██╔════╝██╔═══██╗██╔══██╗██╔════╝██╔══██╗')}  ║
    ║  ${primary('██║     ███████║██║   ██║█████╗      █████╗  ██║   ██║██████╔╝██║     ███████║')}  ║
    ║  ${primary('██║     ██╔══██║╚██╗ ██╔╝██╔══╝      ██╔══╝  ██║   ██║██╔══██╗██║     ██╔══██║')}  ║
    ║  ${primary('███████╗██║  ██║ ╚████╔╝ ███████╗    ██║     ╚██████╔╝██║  ██║╚██████╗██║  ██║')}  ║
    ║  ${primary('╚══════╝╚═╝  ╚═╝  ╚═══╝  ╚══════╝    ╚═╝      ╚═════╝ ╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝')}  ║
    ║                                                                         ║
    ║    ${accent('✨ V A P O R W A V E   E D I T I O N ✨')}                      ║
    ║    ${chrome('Retro-Futuristic AI Assistant')}                              ║
    ║                                                                         ║
    ╚═══════════════════════════════════════════════════════════════════════════════╝`;
    
    console.log(chrome(titleContent));
  }

  /**
   * 🌅 Display retro sunset gradient divider
   */
  private displaySunsetDivider(): void {
    const sunset = this.currentTheme.colors.sunset;
    const gradient = this.createGradientText('⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒⌒', sunset);
    console.log(chalk.hex(sunset)(gradient));
    console.log('');
  }

  /**
   * 🌅 Display retro greeting
   */
  private displayRetroGreeting(): void {
    const primary = chalk.hex(this.currentTheme.colors.primary);
    const secondary = chalk.hex(this.currentTheme.colors.secondary);
    const chrome = chalk.hex(this.currentTheme.colors.chrome);
    
    console.log(primary('    📎 Hey there! I am feeling totally radical and ready to help you code!'));
    console.log(secondary('    🌅 Let us ride the digital waves into the future of programming!'));
    console.log(chrome('    ⚡ Vaporwave-powered assistance with nostalgic vibes ✨'));
    console.log('');
  }

  /**
   * 🌅 Display vaporwave status bar
   */
  private displayVaporwaveStatus(): void {
    const chrome = chalk.hex(this.currentTheme.colors.chrome);
    const accent = chalk.hex(this.currentTheme.colors.accent);
    const primary = chalk.hex(this.currentTheme.colors.primary);
    const secondary = chalk.hex(this.currentTheme.colors.secondary);
    const grid = chalk.hex(this.currentTheme.colors.grid);
    
    console.log(grid('    ┌─────────────────────────────────────────────────────────────┐'));
    console.log(grid('    │  📊 SYSTEM STATUS: ') + primary('OPERATIONAL') + grid('                                                  │'));
    console.log(grid('    │  🌆 AESTHETIC: ') + accent('V A P O R W A V E') + grid('                                      │'));
    console.log(grid('    │  🔥 VIBE: ') + chrome('R E T R O - F U T U R I S T I C') + grid('                                │'));
    console.log(grid('    │  ✨ MOOD: ') + secondary('TOTALLY AWESOME') + grid('                                         │'));
    console.log(grid('    └─────────────────────────────────────────────────────────────┘'));
  }

  /**
   * 🌅 Get vaporwave chat prompt
   */
  getVaporwavePrompt(): string {
    const chrome = chalk.hex(this.currentTheme.colors.chrome);
    const accent = chalk.hex(this.currentTheme.colors.accent);
    return chrome('📎 CLIPPY[') + accent('VW') + chrome(']> ');
  }

  /**
   * 🌅 Display vaporwave message
   */
  displayVaporwaveMessage(message: string, style: 'enthusiastic' | 'helpful' | 'technical' | 'glitch' | 'concerned' = 'enthusiastic'): void {
    const colors = this.getStyleColors(style);
    
    console.log('');
    this.displayRetroBox(message, colors);
    console.log('');
  }

  /**
   * 🌅 Display retro box around message
   */
  private displayRetroBox(message: string, colors: {text: string, border: string}): void {
    const text = chalk.hex(colors.text);
    const border = chalk.hex(colors.border);
    
    const maxLength = 60;
    const lines = this.wordWrap(message, maxLength);
    
    console.log(border('    ╔' + '═'.repeat(maxLength + 2) + '╗'));
    
    lines.forEach(line => {
      const paddedLine = line.padEnd(maxLength);
      console.log(border('    ║ ') + text(paddedLine) + border(' ║'));
    });
    
    console.log(border('    ╚' + '═'.repeat(maxLength + 2) + '╝'));
  }

  /**
   * 🌅 Display glitch effect
   */
  displayGlitchEffect(message: string): void {
    const glitch = chalk.hex(this.currentTheme.colors.glitch);
    const primary = chalk.hex(this.currentTheme.colors.primary);
    
    // Glitch animation
    console.log(glitch(`    ⚡ ${message} ⚡`));
    setTimeout(() => {
      console.log(primary(`    ${message}`));
    }, 100);
    setTimeout(() => {
      console.log(glitch(`    ${message} ✨`));
    }, 200);
  }

  /**
   * 🌅 Display retro progress bar
   */
  displayRetroProgress(current: number, total: number, label: string): void {
    const chrome = chalk.hex(this.currentTheme.colors.chrome);
    const primary = chalk.hex(this.currentTheme.colors.primary);
    const sunset = chalk.hex(this.currentTheme.colors.sunset);
    
    const percentage = Math.floor((current / total) * 100);
    const barLength = 30;
    const filledLength = Math.floor((current / total) * barLength);
    
    const filledBar = '█'.repeat(filledLength);
    const emptyBar = '▒'.repeat(barLength - filledLength);
    
    console.log('');
    console.log(chrome(`    📊 ${label}:`));
    console.log(sunset(`    [${chalk.hex(this.currentTheme.colors.secondary)(filledBar)}${chalk.hex(this.currentTheme.colors.grid)(emptyBar)}] ${percentage}%`));
    console.log('');
  }

  /**
   * 🌅 Display tool result with vaporwave styling
   */
  displayVaporwaveToolResult(result: ClippyToolResult): void {
    console.log('');
    this.displayRetroDivider('OPERATION COMPLETE', 'primary');
    
    if (result.success) {
      this.displayVaporwaveMessage(`✨ ${result.clippyMessage || 'Task completed successfully!'}`, 'enthusiastic');
      
      if (result.explanation) {
        console.log('');
        console.log(chalk.hex(this.currentTheme.colors.chrome)(`    💭 ANALYSIS:`));
        this.displayRetroBox(result.explanation, this.getStyleColors('helpful'));
      }
      
      if (result.nextSteps && result.nextSteps.length > 0) {
        console.log('');
        console.log(chalk.hex(this.currentTheme.colors.accent)(`    🌟 NEXT STEPS:`));
        result.nextSteps.forEach((step, index) => {
          console.log(chalk.hex(this.currentTheme.colors.text)(`       ${index + 1}. ${step}`));
        });
      }
    } else {
      this.displayGlitchEffect(result.error || 'Operation failed');
    }
    
    this.displayRetroDivider('END TRANSMISSION', 'chrome');
  }

  /**
   * 🌅 Display retro divider
   */
  public displayRetroDivider(text: string, style: 'primary' | 'chrome' | 'accent' = 'chrome'): void {
    const colors = {
      primary: this.currentTheme.colors.primary,
      chrome: this.currentTheme.colors.chrome,
      accent: this.currentTheme.colors.accent
    };
    
    const color = colors[style];
    const divider = '◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈◈';
    const centered = divider.substring(0, Math.floor((divider.length - text.length) / 2));
    
    console.log('');
    console.log(chalk.hex(color)(`    ${centered} ${text} ${centered}`));
    console.log('');
  }

  /**
   * 🌅 CRT monitor effect on startup
   */
  private displayCRTEffect(): void {
    // Simulate CRT turning on
    console.log(chalk.gray('    ⚡ INITIALIZING VAPORWAVE SYSTEM... ⚡'));
    setTimeout(() => {
      console.log(chalk.hex(this.currentTheme.colors.accent)('    ┌───────── CRT SCANLINES ENGAGED ─────────┐'));
    }, 200);
    setTimeout(() => {
      console.log(chalk.hex(this.currentTheme.colors.primary)('    │ Loading nostalgic UI components...  │'));
    }, 400);
    setTimeout(() => {
      console.log(chalk.hex(this.currentTheme.colors.secondary)('    │ Compiling retro-futuristic vibes... │'));
    }, 600);
    setTimeout(() => {
      console.log(chalk.hex(this.currentTheme.colors.accent)('    └─────────── SYSTEM READY ───────────┘'));
    }, 800);
  }

  /**
   * 🌅 Create vaporwave theme
   */
  private createVaporwaveTheme(): ClippyVaporwaveTheme {
    return {
      name: 'Vaporwave Dreams',
      colors: {
        name: 'Vaporwave Dreams',
        primary: '#9D4EDD',      // Electric purple
        secondary: '#FF006E',    // Hot pink  
        accent: '#00F5FF',       // Cyan blue
        highlight: '#39FF14',    // Neon green
        chrome: '#C0C0C0',       // Silver chrome
        sunset: '#FF6B35',       // Sunset orange
        grid: '#3A3A3A',         // Dark grid gray
        text: '#F0F0F0',         // Off-white
        glitch: '#FF1744'        // Glitch red
      },
      effects: {
        glitch: true,
        scanlines: true,
        chrome: true,
        glow: true,
        retroGrid: true
      },
      ascii: {
        title: '',
        borders: ['═', '║', '╔', '╗', '╚', '╝'],
        dividers: ['◈', '⌒', '▒', '█'],
        corners: ['╦', '╣', '╩', '╠'],
        patterns: ['▓', '▒', '░', '█']
      }
    };
  }

  /**
   * 🌅 Get colors based on message style
   */
  private getStyleColors(style: string): {text: string, border: string} {
    const colorSets = {
      enthusiastic: { text: this.currentTheme.colors.secondary, border: this.currentTheme.colors.primary },
      helpful: { text: this.currentTheme.colors.accent, border: this.currentTheme.colors.chrome },
      technical: { text: this.currentTheme.colors.text, border: this.currentTheme.colors.highlight },
      glitch: { text: this.currentTheme.colors.glitch, border: this.currentTheme.colors.glitch },
      concerned: { text: this.currentTheme.colors.sunset, border: this.currentTheme.colors.chrome }
    };
    
    return colorSets[style as keyof typeof colorSets] || colorSets.enthusiastic;
  }

  /**
   * 🌅 Word wrap function for message boxes
   */
  private wordWrap(text: string, maxLength: number): string[] {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';
    
    words.forEach(word => {
      if ((currentLine + word).length <= maxLength) {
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

  /**
   * 🌅 Create gradient text effect
   */
  private createGradientText(text: string, color: string): string {
    // Simple gradient using chalk
    return text.split('').map((char, index) => {
      const opacity = Math.sin(index * 0.1) * 0.5 + 0.5;
      return chalk.hex(color)(char);
    }).join('');
  }

  /**
   * 🌅 Toggle vaporwave effects
   */
  toggleEffect(effect: 'glitch' | 'chrome' | 'glow'): void {
    this.currentTheme.effects[effect] = !this.currentTheme.effects[effect];
    
    const status = this.currentTheme.effects[effect] ? 'ENGAGED' : 'DISENGAGED';
    this.displayVaporwaveMessage(`${effect.toUpperCase()} effect: ${status}`, 'technical');
  }

  /**
   * 🌅 Check if an effect is active
   */
  hasEffect(effect: 'glitch' | 'chrome' | 'glow'): boolean {
    return this.currentTheme.effects[effect] || false;
  }

  /**
   * 🌅 Display animated vaporwave divider
   */
  displayAnimatedDivider(text: string): void {
    const frames = [
      '◈◈◈◈◈◈',
      '◇◈◈◈◈◈',
      '◈◇◈◈◈◈',
      '◈◈◇◈◈◈',
      '◈◈◈◇◈◈',
      '◈◈◈◈◇◈',
      '◈◈◈◈◈◇',
      '◈◈◈◈◈◈'
    ];

    let frame = 0;
    const animate = () => {
      console.log('');
      console.log(chalk.hex(this.currentTheme.colors.accent)(`    ${frames[frame]} ${text} ${frames[frame]}`));
      console.log('');
      frame = (frame + 1) % frames.length;
    };

    animate(); // Show first frame immediately
  }

  /**
   * 🌅 Display retro success message
   */
  public displayRetroSuccess(message: string): void {
    this.displayVaporwaveMessage(`✨ ${message}`, 'enthusiastic');
  }

  /**
   * 🌅 Display retro clock
   */
  public displayRetroClock(): void {
    const now = new Date();
    const timeString = now.toLocaleTimeString();
    this.displayVaporwaveMessage(`🕐 Digital Time: ${timeString}`, 'technical');
  }

  /**
   * 🌅 Display vaporwave table
   */
  public displayVaporwaveTable(data: Array<Record<string, string>>): void {
    console.log('');
    this.displayRetroDivider('DATA MATRIX', 'primary');
    
    const chrome = chalk.hex(this.currentTheme.colors.chrome);
    const primary = chalk.hex(this.currentTheme.colors.primary);
    
    if (data.length > 0) {
      const headers = Object.keys(data[0]);
      console.log(chrome('    ╔' + '═'.repeat(50) + '╗'));
      
      // Header row
      const headerRow = headers.map(h => h.padEnd(12)).join(' | ');
      console.log(chrome('    ║ ') + primary(headerRow.padEnd(46)) + chrome(' ║'));
      console.log(chrome('    ╠' + '═'.repeat(50) + '╣'));
      
      // Data rows
      data.slice(0, 5).forEach(row => {
        const dataRow = headers.map(h => (row[h] || '').padEnd(12)).join(' | ');
        console.log(chrome('    ║ ') + chalk.hex(this.currentTheme.colors.text)(dataRow.padEnd(46)) + chrome(' ║'));
      });
      
      console.log(chrome('    ╚' + '═'.repeat(50) + '╝'));
    }
    
    console.log('');
  }

  /**
   * 🌅 Apply vaporwave effect
   */
  public applyVaporwaveEffect(text: string, effect: 'glitch' | 'chrome' | 'glow'): string {
    switch (effect) {
      case 'glitch':
        return chalk.hex(this.currentTheme.colors.glitch)(text);
      case 'chrome':
        return chalk.hex(this.currentTheme.colors.chrome).bold(text);
      case 'glow':
        return chalk.hex(this.currentTheme.colors.accent).bold(text);
      default:
        return text;
    }
  }

  /**
   * 🌅 Display retro menu
   */
  public displayRetroMenu(options: string[]): void {
    console.log('');
    this.displayRetroDivider('VAPORWAVE MENU', 'accent');
    
    options.forEach((option, index) => {
      const icon = (index + 1) % 3 === 0 ? '🌅' : (index + 1) % 2 === 0 ? '⚡' : '📀';
      console.log(chalk.hex(this.currentTheme.colors.accent)(`    ${icon} ${index + 1}. ${option}`));
    });
    
    console.log('');
  }

  /**
   * 🌅 Display boot sequence
   */
  public displayBootSequence(): void {
    this.displayCRTEffect();
    setTimeout(() => {
      console.log(chalk.hex(this.currentTheme.colors.secondary)('    🌅 Vaporwave OS v2.0 Loaded'));
    }, 1000);
    setTimeout(() => {
      console.log(chalk.hex(this.currentTheme.colors.primary)('    📀 Ready for digital adventures...'));
    }, 1500);
    setTimeout(() => {
      this.displayVaporwaveMessage('🎮 System fully operational! Let is code with style!', 'enthusiastic');
    }, 2000);
  }
}

export default ClippyVaporwaveUI;