/**
 * 🌊 Aero Button Component  
 * 
 * Glossy gradient buttons with that signature Frutiger Aero
 * depth and optimism. Smooth hover effects and transitions.
 */

import React, { useState } from 'react';
import { Box, Text } from 'ink';
import chalk from 'chalk';
import { ClippyAeroTheme } from '../clippy-aero-theme';

interface AeroButtonProps {
  children: React.ReactNode;
  theme: ClippyAeroTheme;
  variant?: 'primary' | 'secondary' | 'accent' | 'success' | 'danger';
  size?: 'compact' | 'normal' | 'large';
  disabled?: boolean;
  onClick?: () => void;
  icon?: string;
  selected?: boolean;
}

export const AeroButton: React.FC<AeroButtonProps> = ({
  children,
  theme,
  variant = 'primary',
  size = 'normal',
  disabled = false,
  onClick,
  icon,
  selected
}) => {
  const windowsColors = theme.getWindowsColors();
  const glassColors = theme.getGlassColors();
  
  const getButtonStyles = () => {
    switch (variant) {
      case 'secondary':
        return {
          bg: glassColors.secondary,
          text: glassColors.dark,
          border: glassColors.border
        };
      case 'accent':
        return {
          bg: windowsColors.teal,
          text: glassColors.primary,
          border: windowsColors.blue
        };
      case 'success':
        return {
          bg: windowsColors.green,
          text: glassColors.primary,
          border: windowsColors.teal
        };
      case 'danger':
        return {
          bg: windowsColors.red,
          text: glassColors.primary,
          border: windowsColors.orange
        };
      default:
        return {
          bg: windowsColors.blue,
          text: glassColors.primary,
          border: glassColors.teal
        };
    }
  };
  
  const getSizeStyles = () => {
    const basePadding = '  ';
    switch (size) {
      case 'compact':
        return { padding: basePadding, height: 1 };
      case 'large':
        return { padding: basePadding.repeat(2), height: 3 };
      default:
        return { padding: basePadding, height: 2 };
    }
  };
  
  const [isHovered, setIsHovered] = useState(false);
  const buttonStyles = getButtonStyles();
  const sizeStyles = getSizeStyles();
  
  // Apply hover and disabled states
  let bgStyle = buttonStyles.bg;
  let textStyle = buttonStyles.text;
  let borderStyle = buttonStyles.border;
  
  if (disabled) {
    bgStyle = glassColors.tertiary;
    textStyle = glassColors.border;
  } else if (selected) {
    bgStyle = windowsColors.orange;
    textStyle = glassColors.primary;
  } else if (isHovered) {
    // Slightly lighter/more vibrant on hover
    textStyle = chalk.bold(textStyle);
  }
  
  const buttonContent = (
    <>
      {icon && <Text color={textStyle}>{icon} </Text>}
      <Text color={textStyle} bold={selected || isHovered}>
        {children}
      </Text>
    </>
  );
  
  return (
    <Box marginTop={1}>
      {/* Top shadow/light effect */}
      <Text color={glassColors.border}>
        {'┌' + '─'.repeat(String(children).length + (icon ? 3 : 0) + 4) + '┐'}
      </Text>
      
      {/* Button content */}
      <Box justifyContent="center">
        <Text color={borderStyle}>│</Text>
        <Text color={textStyle} backgroundColor={bgStyle}>
          {sizeStyles.padding}
        </Text>
        {buttonContent}
        <Text color={textStyle} backgroundColor={bgStyle}>
          {sizeStyles.padding}
        </Text>
        <Text color={borderStyle}>│</Text>
      </Box>
      
      {/* Bottom shadow effect */}
      <Text color={bgStyle}>
        {'│' + ' '.repeat(String(children).length + (icon ? 3 : 0) + 4) + '│'}
      </Text>
      <Text color={borderStyle}>
        {'└' + '─'.repeat(String(children).length + (icon ? 3 : 0) + 4) + '┘'}
      </Text>
    </Box>
  );
};

/**
 * Aero Progress Bar - Glassy and elegant
 */
interface AeroProgressBarProps {
  theme: ClippyAeroTheme;
  current: number;
  total: number;
  label?: string;
  color?: 'blue' | 'teal' | 'orange' | 'green';
}

export const AeroProgressBar: React.FC<AeroProgressBarProps> = ({
  theme,
  current,
  total,
  label,
  color = 'blue'
}) => {
  const windowsColors = theme.getWindowsColors();
  const glassColors = theme.getGlassColors();
  
  const progressColor = windowsColors[color];
  const percentage = Math.floor((current / total) * 100);
  const barWidth = 30;
  const filledWidth = Math.floor((current / total) * barWidth);
  
  // Glass effect characters with different shades
  const glassChars = {
    fill: '░',
    empty: '▒',
    progress: '█'
  };
  
  const filledBar = glassChars.progress.repeat(filledWidth);
  const emptyBar = glassChars.empty.repeat(barWidth - filledWidth);
  
  return (
    <Box flexDirection="column" marginTop={1}>
      {label && (
        <Text color={glassColors.dark} bold>
          {label}
        </Text>
      )}
      
      <Box>
        <Text color={glassColors.border}>[</Text>
        <Text color={progressColor} backgroundColor={glassColors.primary}>
          {filledBar}
        </Text>
        <Text color={glassColors.tertiary} backgroundColor={glassColors.primary}>
          {emptyBar}
        </Text>
        <Text color={glassColors.border}>]</Text>
        <Text> {percentage}%</Text>
      </Box>
    </Box>
  );
};

/**
 * Aero Status Indicator - Clean status display
 */
interface AeroStatusIndicatorProps {
  theme: ClippyAeroTheme;
  status: 'online' | 'offline' | 'busy' | 'away';
  label?: string;
}

export const AeroStatusIndicator: React.FC<AeroStatusIndicatorProps> = ({
  theme,
  status,
  label
}) => {
  const windowsColors = theme.getWindowsColors();
  const glassColors = theme.getGlassColors();
  
  const getStatusColors = () => {
    switch (status) {
      case 'online':
        return { dot: windowsColors.green, text: windowsColors.teal };
      case 'busy':
        return { dot: windowsColors.orange, text: windowsColors.orange };
      case 'away':
        return { dot: windowsColors.purple, text: glassColors.dark };
      default:
        return { dot: glassColors.border, text: glassColors.border };
    }
  };
  
  const statusColors = getStatusColors();
  
  return (
    <Box>
      <Text color={statusColors.dot}>●</Text>
      {label && (
        <Text color={statusColors.text}>
          {' '}{label}
        </Text>
      )}
    </Box>
  );
};