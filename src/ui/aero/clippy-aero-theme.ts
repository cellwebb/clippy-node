/**
 * 🌊 Clippy Frutiger Aero Theme System
 * 
 * The optimistic glassy aesthetic of Windows Vista/7 era.
 * Clean, translucent, and elegantly professional!
 */

export interface AeroColorPalette {
  // Core Frutiger Aero Colors
  glass: {
    primary: '#F0F8FF',      // Alice Blue - signature Aero glass
    secondary: '#E8F4FD',    // Light sky blue
    tertiary: '#B8D4E3',     // Muted glass blue
    dark: '#5D7B93',         // Dark glass
    border: '#8DA5BE'        // Glass border
  };
  
  // Windows Vista/Orb Colors
  windows: {
    blue: '#4A90E2',         // Windows Blue
    teal: '#00A4CC',         // Windows Teal  
    orange: '#FF8C00',       // Windows Orange accent
    green: '#00C851',        // Success green
    red: '#FF4444',          // Error red
    purple: '#9B59B6'        // Accent purple
  };
  
  // Gradient Combinations
  gradients: {
    sky: ['#E8F4FD', '#B8D4E3'],      // Sky transition
    glass: ['#F0F8FF', '#E8F4FD'],    // Glass depth
    sunset: ['#4A90E2', '#FF8C00'],   // Sunset accent
    ocean: ['#00A4CC', '#4A90E2'],    // Ocean depth
    cloud: ['#F0F8FF', '#FFFFFF']     // Cloud glow
  };
}

export interface AeroThemeConfig {
  name: string;
  colors: AeroColorPalette;
  
  // Visual Effects
  effects: {
    glassOpacity: number;        // 0.1 - 1.0
    borderGlow: boolean;
    smoothTransitions: boolean;
    subtleAnimations: boolean;
  };
  
  // Typography
  typography: {
    headerFont: 'clean-bold';
    bodyFont: 'clean-regular';
    accentColor: string;
  };
  
  // Layout
  spacing: {
    compact: 'tight';
    comfortable: 'normal'; 
    spacious: 'relaxed';
  };
  
  // Animation Speed
  animations: {
    fast: '100ms';
    normal: '250ms';
    slow: '400ms';
  };
}

export class ClippyAeroTheme {
  private config: AeroThemeConfig;
  
  constructor(config?: Partial<AeroThemeConfig>) {
    this.config = {
      name: 'Windows Vista Optimism',
      colors: {
        glass: {
          primary: '#F0F8FF',
          secondary: '#E8F4FD', 
          tertiary: '#B8D4E3',
          dark: '#5D7B93',
          border: '#8DA5BE'
        },
        windows: {
          blue: '#4A90E2',
          teal: '#00A4CC',
          orange: '#FF8C00', 
          green: '#00C851',
          red: '#FF4444',
          purple: '#9B59B6'
        },
        gradients: {
          sky: ['#E8F4FD', '#B8D4E3'],
          glass: ['#F0F8FF', '#E8F4FD'],
          sunset: ['#4A90E2', '#FF8C00'],
          ocean: ['#00A4CC', '#4A90E2'],
          cloud: ['#F0F8FF', '#FFFFFF']
        }
      },
      effects: {
        glassOpacity: 0.85,
        borderGlow: true,
        smoothTransitions: true,
        subtleAnimations: true
      },
      typography: {
        headerFont: 'clean-bold',
        bodyFont: 'clean-regular', 
        accentColor: '#4A90E2'
      },
      spacing: {
        compact: 'tight',
        comfortable: 'normal',
        spacious: 'relaxed'
      },
      animations: {
        fast: '100ms',
        normal: '250ms', 
        slow: '400ms'
      },
      ...config
    };
  }
  
  // Getters for theme elements
  getColors() {
    return this.config.colors;
  }
  
  getGlassColors() {
    return this.config.colors.glass;
  }
  
  getWindowsColors() {
    return this.config.colors.windows;
  }
  
  getGradients() {
    return this.config.colors.gradients;
  }
  
  getThemeName() {
    return this.config.name;
  }
  
  // Color utilities
  getGlassColor(type: 'primary' | 'secondary' | 'tertiary' | 'dark'): string {
    return this.config.colors.glass[type];
  }
  
  getWindowsColor(type: 'blue' | 'teal' | 'orange' | 'green' | 'red' | 'purple'): string {
    return this.config.colors.windows[type];
  }
  
  getGradient(type: 'sky' | 'glass' | 'sunset' | 'ocean' | 'cloud'): string[] {
    return this.config.colors.gradients[type];
  }
  
  // Effect configuration
  getEffects() {
    return this.config.effects;
  }
  
  useGlassOpacity(): number {
    return this.config.effects.glassOpacity;
  }
  
  hasBorderGlow(): boolean {
    return this.config.effects.borderGlow;
  }
  
  useSmoothTransitions(): boolean {
    return this.config.effects.smoothTransitions;
  }
  
  // Typography
  getTypography() {
    return this.config.typography;
  }
  
  // Animation timing
  getAnimationSpeed(speed: 'fast' | 'normal' | 'slow'): string {
    return this.config.animations[speed];
  }
  
  // Create custom variations
  createCustomVariance(overrides: Partial<AeroThemeConfig>): ClippyAeroTheme {
    return new ClippyAeroTheme({ ...this.config, ...overrides });
  }
}

// Default instance
export const defaultAeroTheme = new ClippyAeroTheme();