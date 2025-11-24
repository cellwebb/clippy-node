/**
 * 🌊 Aero Gradient Text Component
 * 
 * Beautiful gradient text effects mimicking Frutiger Aero's
 * signature smooth color transitions and optimism.
 */

import React from 'react';
import { Text } from 'ink';
import chalk from 'chalk';
import { ClippyAeroTheme } from '../clippy-aero-theme';

interface AeroGradientTextProps {
  children: string;
  theme: ClippyAeroTheme;
  gradient?: 'sky' | 'glass' | 'sunset' | 'ocean' | 'cloud';
  bold?: boolean;
  style?: 'normal' | 'italic' | 'bold';
}

export const AeroGradientText: React.FC<AeroGradientTextProps> = ({
  children,
  theme,
  gradient = 'sky',
  bold = false
}) => {
  const gradientColors = theme.getGradient(gradient);
  
  // Create gradient effect by applying different colors to characters
  const createGradient = (text: string, colors: string[]): string => {
    if (text.length === 0) return '';
    
    const chars = text.split('');
    return chars.map((char, index) => {
      // Calculate color position in gradient
      const colorIndex = Math.floor((index / chars.length) * colors.length);
      const color = colors[Math.min(colorIndex, colors.length - 1)];
      
      const applyStyle = bold ? chalk.bold.hex(color) : chalk.hex(color);
      return applyStyle(char);
    }).join('');
  };
  
  return (
    <Text>
      {createGradient(children, gradientColors)}
    </Text>
  );
};

/**
 * Aero Glow Text - Subtle luminous text effect
 */
interface AeroGlowTextProps {
  children: string;
  theme: ClippyAeroTheme;
  color?: 'blue' | 'teal' | 'orange' | 'green' | 'purple';
  intensity?: 'subtle' | 'normal' | 'bright';
}

export const AeroGlowText: React.FC<AeroGlowTextProps> = ({
  children,
  theme,
  color = 'blue',
  intensity = 'normal'
}) => {
  const windowsColors = theme.getWindowsColors();
  const glassColors = theme.getGlassColors();
  
  const getGlowEffect = () => {
    const baseColor = windowsColors[color];
    
    switch (intensity) {
      case 'subtle':
        // Subtle inner glow with lighter color
        return chalk.hex(glassColors.secondary).bold.hex(baseColor);
      case 'bright':
        // Bright standout glow
        return chalk.bold.hex(baseColor);
      default:
        // Normal balanced glow
        return chalk.hex(baseColor);
    }
  };
  
  return (
    <Text>
      {getGlowEffect()(children)}
    </Text>
  );
};

/**
 * Aero Shadow Text - Text with subtle shadow depth
 */
interface AeroShadowTextProps {
  children: string;
  theme: ClippyAeroTheme;
  shadowColor?: 'dark' | 'blue' | 'teal';
  offset?: 'subtle' | 'normal';
}

export const AeroShadowText: React.FC<AeroShadowTextProps> = ({
  children,
  theme,
  shadowColor = 'dark',
  offset = 'subtle'
}) => {
  const glassColors = theme.getGlassColors();
  const windowsColors = theme.getWindowsColors();
  
  const getShadowColor = () => {
    switch (shadowColor) {
      case 'blue':
        return windowsColors.blue;
      case 'teal':
        return windowsColors.teal;
      default:
        return glassColors.dark;
    }
  };
  
  const shadowCol = getShadowColor();
  const offsetSpace = offset === 'subtle' ? ' ' : '  ';
  
  return (
    <Text>
      {chalk.hex(shadowCol)(offsetSpace + children + offsetSpace)}
    </Text>
  );
};

/**
 * Aero Reflection Text - Text with glass reflection effect
 */
interface AeroReflectionTextProps {
  children: string;
  theme: ClippyAeroTheme;
  glassEffect?: true;
}

export const AeroReflectionText: React.FC<AeroReflectionTextProps> = ({
  children,
  theme,
  glassEffect = true
}) => {
  const glassColors = theme.getGlassColors();
  
  if (!glassEffect) {
    return <Text>{children}</Text>;
  }
  
  // Create reflection by showing text with decreasing opacity
  const originalText = chalk.hex(glassColors.dark)(children);
  const reflectionText = chalk.hex(glassColors.tertiary)(children);
  
  return (
    <Text>
      {originalText}
      {'\n'}
      {reflectionText}
    </Text>
  );
};

/**
 * Aero Wave Text - Text with wave animation effect
 */
interface AeroWaveTextProps {
  children: string;
  theme: ClippyAeroTheme;
  color?: 'blue' | 'teal' | 'orange';
  amplitude?: 'subtle' | 'normal' | 'dramatic';
}

export const AeroWaveText: React.FC<AeroWaveTextProps> = ({
  children,
  theme,
  color = 'blue',
  amplitude = 'normal'
}) => {
  const windowsColors = theme.getWindowsColors();
  const baseColor = windowsColors[color];
  
  const getAmplitudeModifier = () => {
    switch (amplitude) {
      case 'subtle':
        return [0.7, 0.85, 1.0, 0.85, 0.7];
      case 'dramatic':
        return [0.5, 0.75, 1.0, 0.75, 0.5];
      default:
        return [0.6, 0.8, 1.0, 0.8, 0.6];
    }
  };
  
  const amplitudePattern = getAmplitudeModifier();
  const chars = children.split('');
  
  return (
    <Text>
      {chars.map((char, index) => {
        const patternIndex = index % amplitudePattern.length;
        const intensity = amplitudePattern[patternIndex];
        
        // Adjust color brightness based on amplitude
        if (intensity >= 0.9) {
          return chalk.bold.hex(baseColor)(char);
        } else if (intensity <= 0.7) {
          return chalk.hex(baseColor)(char);
        } else {
          return chalk.hex(baseColor)(char);
        }
      }).join('')}
    </Text>
  );
};

export default {
  AeroGradientText,
  AeroGlowText,
  AeroShadowText,
  AeroReflectionText,
  AeroWaveText
};