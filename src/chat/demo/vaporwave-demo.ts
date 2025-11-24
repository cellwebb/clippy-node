#!/usr/bin/env node

/**
 * 🌅 Vaporwave Demo Script
 * 
 * A standalone demo that showcases Clippy's vaporwave UI components
 * in all their retro-futuristic glory!
 */

import { ClippyVaporwaveUI } from '../ui/clippy-vaporwave-ui';
import { ClippyPersonality } from '../../core/ai/clippy-personality';

async function runVaporwaveDemo() {
  // Initialize the vaporwave experience
  const personality = new ClippyPersonality({
    _provider: 'openai',
    model: 'gpt-4',
    apiKey: 'demo-key',
    enthusiasmLevel: 'maximum',
    nostalgiaLevel: 'vaporwave',
    punFrequency: 'occasional',
    useAnimations: true,
    conversationStyle: 'detailed',
    toolConfirmation: 'auto',
    contextStrategy: 'relevant',
    useVaporwave: true
  });
  
  const vaporwaveUI = new ClippyVaporwaveUI(personality);

  // 🌅 Welcome screen
  console.log('📎 Starting vaporwave demo... I\'m practically paperclip-shaped with excitement!');
  
  await vaporwaveUI.showVaporwaveWelcome();

  // ⚡ Demo the various UI components
  await demoComponents(vaporwaveUI);
  
  // 👾 End demo
  vaporwaveUI.displayVaporwaveMessage('🌅 Vaporwave demo complete! Thanks for riding the digital waves!', 'enthusiastic');
}

async function demoComponents(ui: ClippyVaporwaveUI) {
  // Demo different message styles
  ui.displayRetroDivider('MESSAGE STYLES', 'primary');
  
  ui.displayVaporwaveMessage(
    '📎 This is an enthusiastic message with maximum nostalgia!',
    'enthusiastic'
  );
  
  ui.displayVaporwaveMessage(
    '💾 Here\'s some helpful retro-futuristic guidance for you!',
    'helpful'
  );
  
  ui.displayVaporwaveMessage(
    '📊 Technical analysis indicates optimal vaporwave configuration.',
    'technical'
  );

  // Demo glitch effects
  ui.displayRetroDivider('GLITCH EFFECTS', 'accent');
  ui.displayGlitchEffect('Something went wrong in the matrix! ✨');

  // Demo progress bar
  ui.displayRetroDivider('PROGRESS INDICATORS', 'chrome');
  for (let i = 0; i <= 5; i++) {
    ui.displayRetroProgress(i, 5, 'Loading retro vibes');
    await sleep(300);
  }

  // Demo success animation
  ui.displayRetroSuccess('Vaporwave systems operational!');

  // Demo retro clock
  ui.displayRetroClock();

  // Demo table
  ui.displayRetroDivider('RETRO TABLE', 'primary');
  ui.displayVaporwaveTable([
    { Tool: 'File Reader', Status: 'ACTIVE', Vibe: '📀 Chill' },
    { Tool: 'Code Editor', Status: 'STANDBY', Vibe: '🌅 Mellow' },
    { Tool: 'Glitch Engine', Status: 'ENGAGED', Vibe: '⚡ Intense' },
    { Tool: 'Nostalgia Core', Status: 'MAXIMUM', Vibe: '👀📎 Radical' }
  ]);

  // Demo text effects
  ui.displayRetroDivider('TEXT EFFECTS', 'chrome');
  console.log('');
  console.log('    Chrome Effect:  ' + ui.applyVaporwaveEffect('RETRO CHROME TEXT', 'chrome'));
  console.log('    Glow Effect:    ' + ui.applyVaporwaveEffect('NEON GLOW TEXT', 'glow'));
  console.log('    Glitch Effect:  ' + ui.applyVaporwaveEffect('GLITCH TEXT', 'glitch'));
  console.log('');

  // Demo interactive elements
  ui.displayRetroDivider('INTERACTIVE DEMO', 'accent');
  ui.displayRetroMenu([
    'Enter the digital void',
    'Ride the synthwave highway',
    'Explore nostalgic dimensions',
    'Activate maximum retro mode'
  ]);

  // Demo boot sequence
  ui.displayRetroDivider('SYSTEM BOOT', 'chrome');
  ui.displayBootSequence();
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Run the demo if this file is executed directly
if (require.main === module) {
  runVaporwaveDemo().catch(console.error);
}

export { runVaporwaveDemo };