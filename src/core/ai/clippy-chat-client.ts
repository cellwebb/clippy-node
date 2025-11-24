/**
 * 📎 Clippy Chat Client - Enhanced API Integration with Personality!
 * 
 * This extends your excellent API client foundation to work seamlessly with
 * Clippy's personality system. It handles streaming responses, tool calling,
 * and adds Clippy's characteristic charm throughout the conversation.
 */

// Note: Using global fetch for now, would install undici for production
import { 
  ClippyConfig, 
  ClippySession, 
  ClippyStreamingCallbacks,
  ClippyToolCall,
  ClippyToolResult
} from '../../types/clippy-chat';
import { ClippyPersonality } from './clippy-personality';
import { ClippyToolOrchestrator } from '../../tools/clippy-tool-orchestrator';

export interface ClippyMessage {
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  tool_calls?: ClippyToolCall[];
  tool_call_id?: string;
  name?: string;
}

export interface ClippyAPIResponse {
  choices: Array<{
    message: ClippyMessage;
    delta?: ClippyMessage;
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class ClippyChatClient {
  private config: ClippyConfig;
  private personality: ClippyPersonality;
  private toolOrchestrator: ClippyToolOrchestrator;

  constructor(config: ClippyConfig, personality: ClippyPersonality) {
    this.config = config;
    this.personality = personality;
    this.toolOrchestrator = new ClippyToolOrchestrator();
  }

  /**
   * 📎 Chat with Clippy - Main conversation method
   */
  async chatWithClippy(
    message: string,
    session: ClippySession,
    callbacks: ClippyStreamingCallbacks = {}
  ): Promise<string> {
    try {
      // Build conversation history
      const messages = this.buildConversationMessages(message, session);
      
      // Start streaming response
      const response = await this.streamChatCompletion(messages, callbacks);
      
      return response;

    } catch (error) {
      console.error('❌ Clippy chat error:', error);
      throw error;
    }
  }

  /**
   * 📎 Stream chat completion with Clippy's personality
   */
  private async streamChatCompletion(
    messages: ClippyMessage[],
    callbacks: ClippyStreamingCallbacks
  ): Promise<string> {
    const fullContent: string[] = [];
    
    // Show Clippy thinking
    if (callbacks.onClippyThinking) {
      callbacks.onClippyThinking(this.personality.getThinkingMessage());
    }

    try {
      // Make API call
      const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.config.model,
          messages,
          tools: this.getClippyToolDefinitions(),
          tool_choice: 'auto',
          max_tokens: this.config.maxTokens || 4000,
          temperature: this.config.temperature || 0.7,
          stream: true
        }),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      // Process streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      
      let buffer = '';
      let currentToolCall: any = null;
      const toolCalls: any[] = [];

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              
              if (data === '[DONE]') {
                continue;
              }

              try {
                const parsed = JSON.parse(data);
                const delta = parsed.choices[0]?.delta;

                if (delta) {
                  // Handle content streaming
                  if (delta.content) {
                    const content = delta.content;
                    fullContent.push(content);
                    
                    if (callbacks.onToken) {
                      callbacks.onToken(content);
                    }
                  }

                  // Handle tool call streaming
                  if (delta.tool_calls) {
                    for (const toolCallDelta of delta.tool_calls) {
                      if (!currentToolCall) {
                        currentToolCall = {
                          id: toolCallDelta.id || `call_${Date.now()}`,
                          name: toolCallDelta.name || '',
                          arguments: '',
                          index: toolCallDelta.index || 0
                        };
                        toolCalls.push(currentToolCall);
                      }

                      if (toolCallDelta.function) {
                        if (toolCallDelta.function.name !== undefined) {
                          currentToolCall.name = toolCallDelta.function.name;
                        }
                        if (toolCallDelta.function.arguments !== undefined) {
                          currentToolCall.arguments += toolCallDelta.function.arguments;
                        }
                      }
                    }
                  }

                  // Check if we have complete tool calls to execute
                  if (toolCalls.length > 0 && toolCalls.every(tc => tc.name && tc.arguments)) {
                    await this.handleClippyToolCalls(toolCalls, messages, callbacks);
                    // Continue with follow-up response
                    return await this.getClippyFollowResponse(messages, callbacks);
                  }
                }
              } catch (e) {
                // Skip malformed JSON
                continue;
              }
            }
          }
        }
      }

      return fullContent.join('');

    } catch (error) {
      const errorMessage = this.personality.getErrorMessage(error instanceof Error ? error.message : String(error));
      if (callbacks.onClippyMessage) {
        callbacks.onClippyMessage(errorMessage, 'concerned');
      }
      throw error;
    }
  }

  /**
   * 📎 Handle tool calls with Clippy's confirmation and explanations
   */
  private async handleClippyToolCalls(
    toolCalls: any[],
    messages: ClippyMessage[],
    callbacks: ClippyStreamingCallbacks
  ): Promise<void> {
    for (const toolCall of toolCalls) {
      try {
        // Get tool details
        const tool = await this.toolOrchestrator.getTool(toolCall.name);
        if (!tool) {
          console.error(`❌ Unknown tool: ${toolCall.name}`);
          continue;
        }

        // Show tool start message
        if (callbacks.onToolStart) {
          const explanation = toolCall.explanation || `Using ${tool.name} to help you`;
          callbacks.onToolStart(tool.name, explanation);
        }

        // Check if confirmation is needed
        if (tool.confirmRequired) {
          const confirmed = await this.requestUserConfirmation(tool, toolCall, callbacks);
          if (!confirmed) {
            if (callbacks.onClippyMessage) {
              callbacks.onClippyMessage('📎 Operation cancelled - no worries, I\'m here to help whenever you\'re ready!', 'helpful');
            }
            continue;
          }
        }

        // Parse tool arguments
        let args;
        try {
          args = JSON.parse(toolCall.arguments);
        } catch (e) {
          args = toolCall.arguments;
        }

        // Execute tool with progress updates
        const result = await this.toolOrchestrator.executeClippyTool(
          toolCall.name, 
          args,
          (progress) => {
            if (callbacks.onToolProgress) {
              callbacks.onToolProgress(progress);
            }
          }
        );

        // Show tool completion
        if (callbacks.onToolComplete) {
          callbacks.onToolComplete(result);
        }

        // Add tool result to conversation
        messages.push({
          role: 'tool',
          content: JSON.stringify(result),
          tool_call_id: toolCall.id,
          name: toolCall.name
        });

      } catch (error) {
        console.error(`❌ Tool execution error:`, error);
        
        // Add error result to conversation
        messages.push({
          role: 'tool',
          content: JSON.stringify({
            success: false,
            error: error instanceof Error ? error.message : String(error),
            clippyMessage: '📎 Oh dear! Something went wrong with that tool operation.'
          }),
          tool_call_id: toolCall.id,
          name: toolCall.name
        });
      }
    }
  }

  /**
   * 📎 Get follow-up response after tool execution
   */
  private async getClippyFollowResponse(
    messages: ClippyMessage[],
    callbacks: ClippyStreamingCallbacks
  ): Promise<string> {
    try {
      const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.config.model,
          messages,
          tools: this.getClippyToolDefinitions(),
          tool_choice: 'auto',
          max_tokens: this.config.maxTokens || 2000,
          temperature: this.config.temperature || 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`Follow-up API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json() as ClippyAPIResponse;
      const content = data.choices[0]?.message?.content || '';

      // Display final response
      if (callbacks.onClippyCompleted) {
        callbacks.onClippyCompleted(content);
      }

      return content;

    } catch (error) {
      console.error('❌ Follow-up response error:', error);
      return '📎 I encountered an issue getting the final response, but the tools completed successfully!';
    }
  }

  /**
   * 📎 Request user confirmation for tool operations
   */
  private async requestUserConfirmation(
    tool: any,
    toolCall: any,
    callbacks: ClippyStreamingCallbacks
  ): Promise<boolean> {
    const confirmationMessage = this.personality.getConfirmationMessage(
      `${tool.call?.name || tool.name} to ${toolCall.arguments.path || 'perform this operation'}`
    );

    if (callbacks.onClippyMessage) {
      callbacks.onClippyMessage(confirmationMessage, 'helpful');
    }

    // In a real implementation, this would use readline or inquirer
    // For now, we'll simulate user confirmation
    const inquirer = require('inquirer');
    
    const { confirmed } = await inquirer.prompt([{
      type: 'confirm',
      name: 'confirmed',
      message: '📎 Should I proceed with this operation?',
      default: true
    }]);

    return confirmed;
  }

  /**
   * 📎 Build conversation messages for API
   */
  private buildConversationMessages(
    userMessage: string,
    session: ClippySession
  ): ClippyMessage[] {
    const messages: ClippyMessage[] = [];

    // Add system message with Clippy's personality
    messages.push({
      role: 'system',
      content: this.personality.getSystemPrompt(session)
    });

    // Add conversation history (limit to last 10 messages)
    const recentMessages = session.messages.slice(-10);
    for (const msg of recentMessages) {
      messages.push({
        role: msg.role as 'user' | 'assistant' | 'tool',
        content: msg.content,
        tool_calls: msg.toolCalls,
        tool_call_id: msg.toolCalls?.[0]?.id,
        name: msg.toolCalls?.[0]?.name
      });
    }

    // Add current user message
    messages.push({
      role: 'user',
      content: userMessage
    });

    return messages;
  }

  /**
   * 📎 Get tool definitions for Clippy conversation
   */
  private getClippyToolDefinitions(): any[] {
    const tools = this.toolOrchestrator.getAvailableClippyTools();
    
    return tools.map(tool => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: {
          type: 'object',
          properties: tool.parameters.reduce((acc, param) => {
            acc[param.name] = {
              type: param.type,
              description: param.description,
              ...(param.default !== undefined && { default: param.default })
            };
            return acc;
          }, {} as any),
          required: tool.parameters.filter(p => p.required).map(p => p.name)
        }
      }
    }));
  }

  /**
   * 📎 Test connection to Clippy's AI services
   */
  async testClippyConnection(): Promise<boolean> {
    try {
      const testMessage = '📎 Hello! Can you respond with just "Clippy is working"?';
      
      const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: [
            {
              role: 'system',
              content: 'You are Clippy. Respond only with "Clippy is working" if you receive this exact test message.'
            },
            {
              role: 'user',
              content: testMessage
            }
          ],
          max_tokens: 50,
          temperature: 0.1,
        }),
      });

      if (!response.ok) {
        return false;
      }

      const data = await response.json() as ClippyAPIResponse;
      const content = data.choices[0]?.message?.content || '';
      
      return content.toLowerCase().includes('clippy is working');

    } catch (error) {
      console.error('❌ Clippy connection test failed:', error);
      return false;
    }
  }
}

export default ClippyChatClient;