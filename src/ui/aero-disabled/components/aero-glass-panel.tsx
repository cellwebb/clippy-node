/**
 * 🌊 Aero Glass Panel Component
 * 
 * The signature translucent glass effect of Frutiger Aero.
 * Creates beautiful backdrop blur with gradient overlays.
 */

import React from 'react';
import { Box, Text } from 'ink';
import chalk from 'chalk';
import { ClippyAeroTheme } from '../clippy-aero-theme';

interface AeroGlassPanelProps {
  children: React.ReactNode;
  theme: ClippyAeroTheme;
  variant?: 'primary' | 'secondary' | 'accent';
  borderGlow?: boolean;
  padding?: 'compact' | 'normal' | 'spacious';
  title?: string;
  opacity?: number;
}

export const AeroGlassPanel: React.FC<AeroGlassPanelProps> = ({
  children,
  theme,
  variant = 'primary',
  borderGlow = true,
  padding = 'normal',
  title,
  opacity
}) => {
  const glassColors = theme.getGlassColors();
  const windowsColors = theme.getWindowsColors();
  
  // Select color based on variant
  const getGlassColor = () => {
    switch (variant) {
      case 'secondary':
        return glassColors.secondary;
      case 'accent':
        return windowsColors.blue;
      default:
        return glassColors.primary;
    }
  };
  
  const getBorderColor = () => {
    switch (variant) {
      case 'accent':
        return windowsColors.teal;
      default:
        return glassColors.border;
    }
  };
  
  const getPadding = () => {
    switch (padding) {
      case 'compact':
        return '┌──┐';
      case 'spacious':
        return '┌─────────┐';
      default:
        return '┌─────┐';
    }
  };
  
  const panelColor = getGlassColor();
  const borderColor = getBorderColor();
  const panelOpacity = opacity || theme.useGlassOpacity();
  
  // Create glass effect with subtle gradient simulation
  const glassGradient = chalk.hex(panelColor);
  const borderChalk = borderGlow ? chalk.bold.hex(borderColor) : chalk.hex(borderColor);
  
  return (
    <Box flexDirection="column">
      {title && (
        <Box>
          <Text color={borderColor} bold>
            ══ {title} ══
          </Text>
        </Box>
      )}
      <Box flexDirection="column">
        <Text color={borderChalk}>
          {'┌' + '─'.repeat(50) + '┐'}
        </Text>
        
        {React.Children.map(children, (child, index) => (
          <Box key={index}>
            <Text color={borderChalk}>│</Text>
            <Text color={glassGradient}>{' '.repeat(48)}</Text>
            <Text color={borderChalk}>│</Text>
          </Box>
        ))}
        
        <Text color={borderChalk}>
          {'└' + '─'.repeat(50) + '┘'}
        </Text>
      </Box>
    </Box>
  );
};

interface AeroGlassBoxProps {
  children: React.ReactNode;
  theme: ClippyAeroTheme;
  backgroundColor?: string;
  width?: number;
  height?: number;
  paddingX?: number;
  paddingY?: number;
}

export const AeroGlassBox: React.FC<AeroGlassBoxProps> = ({
  children,
  theme,
  backgroundColor,
  width = 52,
  height = 10,
  paddingX = 2,
  paddingY = 1
}) => {
  const glassColors = theme.getGlassColors();
  const bgColor = backgroundColor || glassColors.primary;
  
  // Create content with padding
  const contentWidth = width - (paddingX * 2);
  const contentHeight = height - (paddingY * 2);
  
  return (
    <Box flexDirection="column">
      {/* Top border */}
      <Text color={glassColors.border}>
        {'┌' + '─'.repeat(width - 2) + '┐'}
      </Text>
      
      {/* Content area */}
      {Array.from({ length: paddingY }).map((_, i) => (
        <Box key={`padding-top-${i}`}>
          <Text color={glassColors.border}>│</Text>
          <Text backgroundColor={bgColor}>
            {' '.repeat(width - 2)}
          </Text>
          <Text color={glassColors.border}>│</Text>
        </Box>
      ))}
      
      {/* Children content */}
      <Box>
        <Text color={glassColors.border}>│</Text>
        <Text backgroundColor={bgColor}>
          {' '.repeat(paddingX)}
        </Text>
        <Box flexGrow={1}>
          {children}
        </Box>
        <Text backgroundColor={bgColor}>
          {' '.repeat(paddingX)}
        </Text>
        <Text color={glassColors.border}>│</Text>
      </Box>
      
      {Array.from({ length: paddingY - 1 }).map((_, i) => (
        <Box key={`padding-bottom-${i}`}>
          <Text color={glassColors.border}>│</Text>
          <Text backgroundColor={bgColor}>
            {' '.repeat(width - 2)}
          </Text>
          <Text color={glassColors.border}>│</Text>
        </Box>
      ))}
      
      {/* Bottom border */}
      <Text color={glassColors.border}>
        {'└' + '─'.repeat(width - 2) + '┘'}
      </Text>
    </Box>
  );
};