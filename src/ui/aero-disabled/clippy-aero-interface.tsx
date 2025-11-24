/**
 * 🌊 Clippy Frutiger Aero Interface
 * 
 * The complete Frutiger Aero terminal experience for Clippy AI.
 * Glass panels, smooth animations, and Windows Vista optimism!
 */

import React, { useState, useEffect } from 'react';
import { render } from 'ink';
import { Box, Text, useInput, useApp } from 'ink';
import chalk from 'chalk';
import { ClippyPersonality } from '../../core/ai/clippy-personality';
import { ClippyChatClient } from '../../core/ai-clippy-client-simple';
import { ClippyConfig } from '../../types/clippy-chat';
import { ClippyAeroTheme, defaultAeroTheme } from './clippy-aero-theme';
import { AeroGlassPanel } from './components/aero-glass-panel';
import { AeroButton, AeroProgressBar, AeroStatusIndicator } from './components/aero-button';
import { AeroGradientText, AeroGlowText } from './components/aero-gradient-text';
import { AeroHeader, AeroStatusBar } from './components/aero-header';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  style?: 'enthusiastic' | 'helpful' | 'technical' | 'optimistic';
}

interface ClippyAeroInterfaceProps {
  config: ClippyConfig;
  personality: ClippyPersonality;
  theme: ClippyAeroTheme;
}

export const ClippyAeroInterface: React.FC<ClippyAeroInterfaceProps> = ({
  config,
  personality,
  theme
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentView, setCurrentView] = useState<'welcome' | 'chat' | 'help'>('welcome');
  
  const { exit } = useApp();

  // Initialize client
  const [client] = useState(() => new ClippyChatClient(config, personality));

  // Handle keyboard input
  useInput((inputChar, key) => {
    if (key.escape) {
      exit();
    }
    
    if (key.return && input.trim()) {
      if (input.toLowerCase() === 'help') {
        setCurrentView('help');
      } else if (input.toLowerCase() === 'clear') {
        setMessages([]);
      } else if (input.toLowerCase() === 'exit') {
        exit();
      } else if (input.toLowerCase() === 'back') {
        setCurrentView('chat');
      } else {
        handleUserInput(input.trim());
      }
      setInput('');
    } else if (key.delete || key.backspace) {
      setInput(prev => prev.slice(0, -1));
    } else if (key.ctrl && inputChar === 'c') {
      exit();
    } else if (inputChar) {
      setInput(prev => prev + inputChar);
    }
  });

  const handleUserInput = async (userInput: string) => {
    if (currentView !== 'chat') {
      setCurrentView('chat');
    }

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userInput,
      timestamp: new Date(),
      style: 'helpful'
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    try {
      // Get AI response
      const response = await client.chatWithClippy(userInput, undefined, {
        onToken: () => {},
        onComplete: (fullResponse) => {
          const assistantMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: fullResponse,
            timestamp: new Date(),
            style: 'optimistic'
          };

          setMessages(prev => [...prev, assistantMessage]);
          setIsTyping(false);
        }
      });
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `📎 Oops! Something went wrong: ${error instanceof Error ? error.message : String(error)}`,
        timestamp: new Date(),
        style: 'helpful'
      };

      setMessages(prev => [...prev, errorMessage]);
      setIsTyping(false);
    }
  };

  const renderWelcome = () => {
    const glassColors = theme.getGlassColors();
    const windowsColors = theme.getWindowsColors();
    
    return (
      <AeroGlassPanel theme={theme} title="🌊 Welcome to Clippy Aero" padding="normal">
        <Box flexDirection="column" alignItems="center">
          <AeroGradientText 
            theme={theme} 
            gradient="sunset" 
            bold
          >
            ✨ The Future is Optimistic! ✨
          </AeroGradientText>
          
          <Box marginTop={1}>
            <Text color={glassColors.dark}>
              Experience the glassy elegance of Frutiger Aero
            </Text>
          </Box>
          
          <Box marginTop={2}>
            <Box flexDirection="column" alignItems="flex-start">
              <AeroGlowText theme={theme} color="blue">
                📎 Press Enter to start chatting
              </AeroGlowText>
              <AeroGlowText theme={theme} color="teal">
                💬 Type 'help' for commands
              </AeroGlowText>
              <AeroGlowText theme={theme} color="orange">
                🌊 Enjoy the glassy interface!
              </AeroGlowText>
            </Box>
          </Box>
          
          <Box marginTop={2}>
            <AeroStatusBar theme={theme} items={[
              { label: 'Status', value: 'Ready', color: 'green' },
              { label: 'Theme', value: 'Frutiger Aero', color: 'blue' },
              { label: 'Version', value: '2.0', color: 'teal' }
            ]} />
          </Box>
        </Box>
      </AeroGlassPanel>
    );
  };

  const renderChat = () => {
    const glassColors = theme.getGlassColors();
    const windowsColors = theme.getWindowsColors();
    
    return (
      <Box flexDirection="column" height="100%">
        {/* Header */}
        <Box marginBottom={1}>
          <AeroGradientText theme={theme} gradient="sky" bold>
            🌊 CLIPPY AERO - Glassy Chat Interface
          </AeroGradientText>
        </Box>
        
        {/* Messages Area */}
        <Box flexDirection="column" flexGrow={1} marginBottom={1}>
          {messages.length === 0 ? (
            <Box flexDirection="column" alignItems="center">
              <Text color={glassColors.tertiary}>
                Start chatting with Clippy! Type a message and press Enter.
              </Text>
            </Box>
          ) : (
            messages.map((message) => (
              <Box key={message.id} marginBottom={1}>
                <AeroGlassPanel theme={theme} padding="compact">
                  <Box flexDirection="column">
                    <Box>
                      <Text 
                        color={message.role === 'user' ? windowsColors.teal : windowsColors.blue}
                        bold
                      >
                        {message.role === 'user' ? '👤 You' : '📎 Clippy'}
                      </Text>
                      <Text color={glassColors.tertiary}>
                        {' '}{message.timestamp.toLocaleTimeString()}
                      </Text>
                    </Box>
                    <Box marginTop={1}>
                      <Text color={glassColors.dark}>
                        {message.content}
                      </Text>
                    </Box>
                  </Box>
                </AeroGlassPanel>
              </Box>
            ))
          )}
          
          {isTyping && (
            <Box>
              <Text color={glassColors.tertiary}>
                📎 Clippy is thinking...
              </Text>
            </Box>
          )}
        </Box>
        
        {/* Input Area */}
        <AeroGlassPanel theme={theme} padding="compact" title="💬 Message">
          <Box flexDirection="row">
            <Text color={windowsColors.teal}>⟩</Text>
            <Text>{' '}</Text>
            <Text color={glassColors.dark}>
              {input || '<type your message>'}
            </Text>
            <Text>_</Text>
          </Box>
        </AeroGlassPanel>
        
        {/* Status Bar */}
        <Box marginTop={1}>
          <AeroStatusBar theme={theme} items={[
            { label: 'Status', value: isTyping ? 'Typing...' : 'Ready', color: isTyping ? 'orange' : 'green' },
            { label: 'Messages', value: messages.length.toString(), color: 'blue' },
            { label: 'Theme', value: 'Aero', color: 'teal' }
          ]} />
        </Box>
      </Box>
    );
  };

  const renderHelp = () => {
    const glassColors = theme.getGlassColors();
    const windowsColors = theme.getWindowsColors();
    
    return (
      <Box flexDirection="column">
        <AeroHeader 
          theme={theme}
          title="Clippy Aero Help"
          subtitle="Commands and Features"
          showOrb={true}
        />
        
        <AeroGlassPanel theme={theme} title="🌊 Available Commands">
          <Box flexDirection="column">
            <AeroGlowText theme={theme} color="blue">
              help      - Show this help screen
            </AeroGlowText>
            <AeroGlowText theme={theme} color="teal">
              clear     - Clear chat history
            </AeroGlowText>
            <AeroGlowText theme={theme} color="orange">
              back      - Return to chat
            </AeroGlowText>
            <AeroGlowText theme={theme} color="green">
              exit      - Exit the application
            </AeroGlowText>
          </Box>
        </AeroGlassPanel>
        
        <Box marginTop={1}>
          <AeroGlassPanel theme={theme} title="✨ Aero Features">
            <Box flexDirection="column">
              <Text color={glassColors.dark}>
                • Glass panels with transparency effects
              </Text>
              <Text color={glassColors.dark}>
                • Gradient text animations  
              </Text>
              <Text color={glassColors.dark}>
                • Windows Vista/7 color scheme
              </Text>
              <Text color={glassColors.dark}>
                • Smooth transitions and animations
              </Text>
              <Text color={glassColors.dark}>
                • Optimistic, clean interface design
              </Text>
            </Box>
          </AeroGlassPanel>
        </Box>
        
        <Box marginTop={1}>
          <Text color={glassColors.tertiary} italic>
            Type 'back' to return to chat
          </Text>
        </Box>
      </Box>
    );
  };

  // Render current view
  return (
    <Box flexDirection="column" paddingX={2}>
      {currentView === 'welcome' && renderWelcome()}
      {currentView === 'chat' && renderChat()}
      {currentView === 'help' && renderHelp()}
    </Box>
  );
};

/**
 * Start the Aero interface
 */
export const startClippyAero = async (config: ClippyConfig) => {
  const personality = new ClippyPersonality(config);
  const theme = new ClippyAeroTheme();
  
  const { waitUntilExit } = render(
    <ClippyAeroInterface 
      config={config} 
      personality={personality} 
      theme={theme} 
    />
  );
  
  await waitUntilExit();
};

export default ClippyAeroInterface;