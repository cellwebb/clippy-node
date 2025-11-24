/**
 * 🌊 Simple Frutiger Aero Terminal Demo
 * 
 * A quick demonstration of the Frutiger Aero aesthetic
 * without complex React dependencies.
 */

import chalk from 'chalk';
import figlet from 'figlet';
import gradient from 'gradient-string';

// 🌊 Frutiger Aero Color Palette
const aeroColors = {
  glass: '#F0F8FF',      // Alice Blue - signature Aero glass
  sky: '#E8F4FD',        // Light sky blue
  teal: '#00A4CC',       // Windows Teal
  blue: '#4A90E2',       // Windows Blue
  orange: '#FF8C00',     // Windows Orange
  green: '#00C851'       // Success green
};

/**
 * Create beautiful glass panels with borders
 */
function createGlassPanel(title: string, content: string[], color: string = aeroColors.glass): string {
  const borderColor = chalk.hex('#8DA5BE');
  const bgColor = chalk.hex(color);
  
  const maxWidth = 52;
  const padding = 2;
  const contentWidth = maxWidth - (padding * 2) - 4; // Account for borders
  
  let result = '';
  
  // Top border with title
  if (title) {
    const titlePadding = Math.floor((maxWidth - title.length - 4) / 2);
    result += borderColor(`${'═'.repeat(titlePadding)} ${title} ${'═'.repeat(titlePadding)}\n`);
    result += borderColor('╔' + '═'.repeat(maxWidth - 2) + '╗\n');
  } else {
    result += borderColor('╔' + '═'.repeat(maxWidth - 2) + '╗\n');
  }
  
  // Content
  content.forEach(line => {
    const wrappedLine = wrapText(line, contentWidth);
    wrappedLine.forEach(wrapped => {
      const paddedLine = wrapped.padEnd(contentWidth);
      result += borderColor('│') + bgColor(' '.repeat(padding) + paddedLine + ' '.repeat(padding)) + borderColor('│\n');
    });
  });
  
  // Bottom border
  result += borderColor('╚' + '═'.repeat(maxWidth - 2) + '╝');
  
  return result;
}

/**
 * Wrap text to fit within a specified width
 */
function wrapText(text: string, width: number): string[] {
  if (text.length <= width) return [text];
  
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';
  
  words.forEach(word => {
    if ((currentLine + word).length <= width) {
      currentLine += (currentLine ? ' ' : '') + word;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  });
  
  if (currentLine) lines.push(currentLine);
  return lines;
}

/**
 * Create gradient text effect
 */
function createGradientText(text: string, colors: string[]): string {
  return gradient(colors)(text);
}

/**
 * Create progress bar
 */
function createProgressBar(current: number, total: number, width: number = 30): string {
  const percentage = Math.floor((current / total) * 100);
  const filled = Math.floor((current / total) * width);
  const empty = width - filled;
  
  const filledBar = chalk.hex(aeroColors.orange)('█'.repeat(filled));
  const emptyBar = chalk.hex('#C0C0C0')('░'.repeat(empty));
  
  return `[${filledBar}${emptyBar}] ${percentage}%`;
}

/**
 * Main demo function
 */
export function runSimpleAeroDemo(): void {
  console.clear();
  
  // 🌊 ASCII Banner with gradient
  const bannerText = figlet.textSync('CLIPPY AERO', { 
    font: 'Standard',
    horizontalLayout: 'default',
    verticalLayout: 'default'
  });
  
  console.log(createGradientText(bannerText, [aeroColors.teal, aeroColors.blue]));
  console.log('');
  console.log(chalk.hex(aeroColors.orange)('🌊 The Future is Optimistic - Frutiger Aero Edition 🌊'));
  console.log('');
  
  // Welcome glass panel
  console.log(createGlassPanel('🌊 Welcome to the Future', [
    '',
    chalk.hex(aeroColors.blue)('✨ Experience the glassy elegance of Frutiger Aero!'),
    chalk.hex(aeroColors.teal)('📎 Professional AI assistance with modern aesthetics'),
    chalk.hex(aeroColors.green)('🌅 Optimistic, clean, and beautifully designed interface'),
    chalk.hex(aeroColors.orange)('💫 Perfect blend of nostalgia and modernity'),
    ''
  ], aeroColors.glass));
  
  console.log('');
  
  // Features glass panel
  console.log(createGlassPanel('✨ Frutiger Aero Features', [
    '',
    chalk.hex(aeroColors.teal)('• 🌊 Glass panels with translucent effects'),
    chalk.hex(aeroColors.blue)('• 🎨 Smooth gradient transitions'),
    chalk.hex(aeroColors.green)('• 💫 Windows Vista/7 color scheme'),
    chalk.hex(aeroColors.orange)('• 🪟 Clean, optimistic design language'),
    chalk.hex(aeroColors.teal)('• 📎 Professional AI assistance'),
    ''
  ], aeroColors.sky));
  
  console.log('');
  
  // Progress demonstration
  console.log(createGlassPanel('🚀 System Loading', [
    '',
    chalk.hex(aeroColors.blue)('Initializing glassy components:'),
    createProgressBar(15, 20),
    '',
    chalk.hex(aeroColors.teal)('Loading optimistic themes:'),
    createProgressBar(18, 20),
    '',
    chalk.hex(aeroColors.green)('Preparing beautiful interface:'),
    createProgressBar(20, 20),
    ''
  ], aeroColors.glass));
  
  console.log('');
  
  // Status indicators
  console.log(createGlassPanel('📊 System Status', [
    '',
    chalk.hex(aeroColors.green)('🟢 Glass Effects: ENABLED'),
    chalk.hex(aeroColors.teal)('🟢 Gradients: OPTIMISTIC'),
    chalk.hex(aeroColors.blue)('🟢 Clippy AI: READY'),
    chalk.hex(aeroColors.orange)('🟢 Aesthetic: FRUTIGER AERO'),
    ''
  ], aeroColors.sky));
  
  console.log('');
  
  // Color showcase
  console.log(createGlassPanel('🎨 Color Palette', [
    '',
    chalk.hex(aeroColors.glass)('█ Glass Blue (F0F8FF)'),
    chalk.hex(aeroColors.sky)('█ Sky Blue (E8F4FD)'),
    chalk.hex(aeroColors.teal)('█ Windows Teal (00A4CC)'),
    chalk.hex(aeroColors.blue)('█ Windows Blue (4A90E2)'),
    chalk.hex(aeroColors.orange)('█ Windows Orange (FF8C00)'),
    chalk.hex(aeroColors.green)('█ Success Green (00C851)'),
    ''
  ], aeroColors.glass));
  
  console.log('');
  
  // Final message
  const finalMessage = createGradientText('🌊 Ready for the most beautiful coding experience! 📎', [aeroColors.blue, aeroColors.orange]);
  console.log(finalMessage);
  console.log('');
  console.log(chalk.hex(aeroColors.teal).italic('The glassy future is here - let\'s code with style! ✨'));
  console.log('');
}

// Run demo if this file is executed directly
if (require.main === module) {
  runSimpleAeroDemo();
}