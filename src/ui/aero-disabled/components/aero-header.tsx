/**
 * 🌊 Aero Header Component
 * 
 * Elegant headers with glass panels, gradients, and
 * the optimistic styling of Frutiger Aero.
 */

import React from 'react';
import { Box, Text } from 'ink';
import chalk from 'chalk';
import figlet from 'figlet';
import { ClippyAeroTheme } from '../clippy-aero-theme';
import { AeroGradientText } from './aero-gradient-text';

interface AeroHeaderProps {
  theme: ClippyAeroTheme;
  title: string;
  subtitle?: string;
  version?: string;
  showOrb?: boolean;
}

export const AeroHeader: React.FC<AeroHeaderProps> = ({
  theme,
  title,
  subtitle,
  version,
  showOrb = true
}) => {
  const windowsColors = theme.getWindowsColors();
  const glassColors = theme.getGlassColors();
  
  // Create ASCII art for the Windows orb/icon
  const createOrb = () => {
    if (!showOrb) return '';
    
    return `
${chalk.hex(windowsColors.blue)('    ╔══════════════════╗')}
${chalk.hex(windowsColors.teal)('    ║                  ║')}
${chalk.hex(windowsColors.orange)('    ║   🌊 CLIPPY AI   ║')}
${chalk.hex(windowsColors.teal)('    ║                  ║')}
${chalk.hex(windowsColors.blue)('    ╚══════════════════╝')}`;
  };
  
  // Create stylized main title
  const createTitleArt = (text: string) => {
    try {
      // Using figlet for large ASCII text
      return figlet.textSync(text, { 
        font: 'Standard',
        horizontalLayout: 'default',
        verticalLayout: 'default'
      });
    } catch (error) {
      // Fallback to gradient text if figlet fails
      return text;
    }
  };
  
  const titleArt = createTitleArt(title);
  
  return (
    <Box flexDirection="column" alignItems="center" marginBottom={1}>
      {/* Windows Orb */}
      {showOrb && (
        <Box flexDirection="column" alignItems="center" marginBottom={1}>
          <Text>
            {createOrb()}
          </Text>
        </Box>
      )}
      
      {/* Main Title */}
      <Box flexDirection="column" alignItems="center" marginBottom={1}>
        {titleArt.includes('\n') ? (
          // ASCII art title
          <Text color={windowsColors.blue} bold>
            {titleArt}
          </Text>
        ) : (
          // Gradient title
          <AeroGradientText theme={theme} gradient="sunset" bold>
            {title}
          </AeroGradientText>
        )}
      </Box>
      
      {/* Subtitle */}
      {subtitle && (
        <Box marginTop={1}>
          <Text color={glassColors.dark} italic>
            {subtitle}
          </Text>
        </Box>
      )}
      
      {/* Version */}
      {version && (
        <Box marginTop={1}>
          <Text color={glassColors.tertiary}>
            Version {version}
          </Text>
        </Box>
      )}
      
      {/* Decorative separator */}
      <Box marginTop={1}>
        <Text color={windowsColors.teal}>
          {'╡' + '═'.repeat(40) + '╞'}
        </Text>
      </Box>
    </Box>
  );
};

/**
 * Aero Status Bar - Clean status information
 */
interface AeroStatusBarProps {
  theme: ClippyAeroTheme;
  items: Array<{
    label: string;
    value: string;
    color?: 'blue' | 'teal' | 'orange' | 'green' | 'red';
  }>;
}

export const AeroStatusBar: React.FC<AeroStatusBarProps> = ({
  theme,
  items
}) => {
  const windowsColors = theme.getWindowsColors();
  const glassColors = theme.getGlassColors();
  
  return (
    <Box flexDirection="column" marginTop={1}>
      <Box flexDirection="row" justifyContent="space-between" paddingX={2}>
        {items.map((item, index) => {
          const valueColor = item.color ? windowsColors[item.color] : glassColors.dark;
          
          return (
            <Box key={index}>
              <Text color={glassColors.dark}>
                {item.label}:{' '}
              </Text>
              <Text color={valueColor} bold>
                {item.value}
              </Text>
            </Box>
          );
        })}
      </Box>
      
      {/* Bottom border */}
      <Text color={glassColors.border}>
        {'╚' + '═'.repeat(50) + '╝'}
      </Text>
    </Box>
  );
};

/**
 * Aero Welcome Screen - Complete welcome experience
 */
interface AeroWelcomeScreenProps {
  theme: ClippyAeroTheme;
  title: string;
  subtitle: string;
  features: string[];
  commands?: Array<{
    command: string;
    description: string;
  }>;
}

export const AeroWelcomeScreen: React.FC<AeroWelcomeScreenProps> = ({
  theme,
  title,
  subtitle,
  features,
  commands
}) => {
  const glassColors = theme.getGlassColors();
  
  return (
    <Box flexDirection="column" alignItems="center">
      <AeroHeader 
        theme={theme}
        title={title}
        subtitle={subtitle}
        version="2.0"
        showOrb={true}
      />
      
      {/* Features */}
      <Box flexDirection="column" alignItems="flex-start" marginTop={1} marginBottom={1}>
        <AeroGradientText theme={theme} gradient="sky" bold>
          🌊 Frutiger Aero Features:
        </AeroGradientText>
        {features.map((feature, index) => (
          <Box key={index} marginLeft={2}>
            <Text color={glassColors.dark}>
              • {feature}
            </Text>
          </Box>
        ))}
      </Box>
      
      {/* Commands */}
      {commands && commands.length > 0 && (
        <Box flexDirection="column" alignItems="flex-start" marginTop={1}>
          <AeroGradientText theme={theme} gradient="ocean" bold>
            💫 Available Commands:
          </AeroGradientText>
          {commands.map((cmd, index) => (
            <Box key={index} marginLeft={2}>
              <Text color={glassColors.tertiary}>
                {cmd.command.padEnd(12)} - {cmd.description}
              </Text>
            </Box>
          ))}
        </Box>
      )}
      
      {/* Welcome message */}
      <Box flexDirection="column" alignItems="center" marginTop={2}>
        <Text color={glassColors.dark} italic>
          The future is bright, optimistic, and full of possibilities! 🌊✨
        </Text>
      </Box>
    </Box>
  );
};

export default {
  AeroHeader,
  AeroStatusBar,
  AeroWelcomeScreen
};