/**
 * 📎 Real OpenAI Client Integration for Clippy
 */

import OpenAI from 'openai';
import { ClippyConfig } from '../../types/clippy-chat';
import { ClippyPersonality } from './clippy-personality';

export interface OpenAIStreamCallbacks {
  onToken?: (token: string) => void;
  onClippyMessage?: (message: string, style: 'enthusiastic' | 'helpful' | 'technical' | 'humorous' | 'concerned') => void;
  onComplete?: (fullMessage: string) => void;
  onError?: (error: Error) => void;
}

export class ClippyOpenAIClient {
  private openai: OpenAI;
  private personality: ClippyPersonality;
  private config: ClippyConfig;

  constructor(config: ClippyConfig, personality: ClippyPersonality) {
    this.config = config;
    this.personality = personality;
    
    if (!config.apiKey) {
      throw new Error('📎 Oh no! I need an OpenAI API key to help you. Please set OPENAI_API_KEY environment variable!');
    }

    this.openai = new OpenAI({
      apiKey: config.apiKey,
    });
  }

  /**
   * 📎 Generate a response from Clippy using OpenAI
   */
  async generateResponse(
    userMessage: string,
    projectContext?: string,
    callbacks: OpenAIStreamCallbacks = {}
  ): Promise<string> {
    try {
      const systemPrompt = this.buildSystemPrompt(projectContext);
      const personalityEnhancedMessage = this.personality.enhanceUserMessage(userMessage);

      const completion = await this.openai.chat.completions.create({
        model: this.config.model || 'gpt-4',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: personalityEnhancedMessage
          }
        ],
        temperature: 0.7,
        max_tokens: 2000,
        stream: true
      });

      let fullResponse = '';
      const responseStyle = this.personality.getResponseStyle(userMessage);

      for await (const chunk of completion) {
        const token = chunk.choices[0]?.delta?.content || '';
        
        if (token) {
          fullResponse += token;
          
          if (callbacks.onToken) {
            callbacks.onToken(token);
          }
        }
      }

      const clippyResponse = this.personality.enhanceResponse(fullResponse);

      if (callbacks.onClippyMessage) {
        callbacks.onClippyMessage(clippyResponse, responseStyle);
      }

      if (callbacks.onComplete) {
        callbacks.onComplete(clippyResponse);
      }

      return clippyResponse;

    } catch (error) {
      const errorMessage = error instanceof Error ? error : new Error(String(error));
      
      if (callbacks.onError) {
        callbacks.onError(errorMessage);
      }

      throw errorMessage;
    }
  }

  /**
   * 📎 Build the system prompt with Clippy's personality
   */
  private buildSystemPrompt(projectContext?: string): string {
    const personalityPrompt = this.personality.getSystemPrompt();
    
    const contextPrompt = projectContext 
      ? `\n\n**Current Project Context:**\n${projectContext}\n\nUse this context to provide more relevant and helpful responses.`
      : '';

    return `${personalityPrompt}\n\n**Your Capabilities:**\n- Generate high-quality code in any language\n- Debug and fix bugs\n- Explain code and concepts clearly\n- Refactor code to improve quality\n- Add tests and documentation\n- Analyze project structure\n- Suggest best practices${contextPrompt}\n\n**Important:** Always be helpful, enthusiastic, and maintain the Clippy personality throughout your responses.`;
  }

  /**
   * 📎 Quick command generation (non-streaming)
   */
  async quickGenerate(type: string, name?: string, context?: string): Promise<string> {
    const prompt = this.buildQuickGeneratePrompt(type, name, context);
    
    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: this.personality.getSystemPrompt()
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 1500
      });

      const response = completion.choices[0]?.message?.content || '📎 I had trouble generating that. Could you try again?';
      return this.personality.enhanceResponse(response);

    } catch (error) {
      throw new Error(`📎 Oh fiddlesticks! I couldn't generate the ${type}: ${error}`);
    }
  }

  /**
   * 📎 Build prompt for quick generation commands
   */
  private buildQuickGeneratePrompt(type: string, name?: string, context?: string): string {
    const namePart = name ? ` named "${name}"` : '';
    const contextPart = context ? `\n\nContext: ${context}` : '';
    
    return `📎 Please generate a ${type}${namePart}${contextPart}.\n\nRequirements:\n- Use modern best practices\n- Include TypeScript types when applicable\n- Add helpful comments\n- Make it production-ready\n- Follow clean code principles\n\nOnly return the code, no explanations needed.`;
  }

  /**
   * 📎 Analyze code for issues and suggestions
   */
  async analyzeCode(code: string, language?: string): Promise<string> {
    const prompt = `📎 Please analyze this ${language || 'code'} for issues, improvements, and best practices:\n\n\`\`\`${language || ''}\n${code}\n\`\`\`\n\nProvide:\n1. Issues found (if any)\n2. Improvement suggestions\n3. Best practices recommendations\n4. Refactoring opportunities`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: this.personality.getSystemPrompt()
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.2,
        max_tokens: 1000
      });

      const response = completion.choices[0]?.message?.content || '📎 I had trouble analyzing that code.';
      return this.personality.enhanceResponse(response);

    } catch (error) {
      throw new Error(`📎 Oh bother! I couldn't analyze the code: ${error}`);
    }
  }
}

export default ClippyOpenAIClient;