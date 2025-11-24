import { BaseApiClient } from './base-api-client';
import { AIRequest, AIResponse, ToolDefinition, ToolCall } from './types';

/**
 * Raw HTTP API client for OpenAI integration without SDK dependencies
 */
export class OpenAIClient extends BaseApiClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(config: {
    apiKey: string;
    model?: string;
    baseUrl?: string;
    timeout?: number;
  }) {
    super({ timeout: config.timeout || 30000 });
    this.apiKey = config.apiKey;
    this.model = config.model || 'gpt-3.5-turbo';
    this.baseUrl = config.baseUrl || 'https://api.openai.com/v1';
  }

  /**
   * Make a raw HTTP request to OpenAI API
   */
  protected async makeRequest(endpoint: string, data: any): Promise<any> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      await this.handleApiError(response);
    }

    return response.json();
  }

  /**
   * Handle API error responses
   */
  private async handleApiError(response: Response): Promise<never> {
    let errorMessage = `API request failed with status ${response.status}`;
    
    try {
      const errorData = await response.json() as any;
      if (errorData.error) {
        errorMessage = errorData.error.message || errorMessage;
      }
    } catch {
      // If we can't parse the error response, use the status message
      errorMessage = response.statusText || errorMessage;
    }

    throw new Error(errorMessage);
  }

  /**
   * Complete a chat completion request
   */
  override async completion(request: AIRequest): Promise<AIResponse> {
    const requestData = {
      model: this.model,
      messages: request.messages,
      temperature: request.temperature ?? 0.7,
      max_tokens: request.maxTokens,
      stream: false,
      tools: request.tools ? this.formatTools(request.tools) : undefined,
      tool_choice: request.toolChoice,
    };

    const response = await this.makeRequest('/chat/completions', requestData);
    
    return {
      id: response.id,
      content: response.choices[0]?.message?.content || '',
      toolCalls: response.choices[0]?.message?.tool_calls ? 
        response.choices[0].message.tool_calls.map(this.formatToolCall) : [],
      usage: {
        promptTokens: response.usage?.prompt_tokens || 0,
        completionTokens: response.usage?.completion_tokens || 0,
        totalTokens: response.usage?.total_tokens || 0,
      },
      finishReason: response.choices[0]?.finish_reason || 'unknown',
    };
  }

  /**
   * Stream a chat completion request
   */
  override async *streamCompletion(request: AIRequest): AsyncGenerator<Partial<AIResponse>, void, unknown> {
    const requestData = {
      model: this.model,
      messages: request.messages,
      temperature: request.temperature ?? 0.7,
      max_tokens: request.maxTokens,
      stream: true,
      tools: request.tools ? this.formatTools(request.tools) : undefined,
      tool_choice: request.toolChoice,
    };

    const url = `${this.baseUrl}/chat/completions`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        await this.handleApiError(response);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Response body is not readable');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (trimmedLine === '' || trimmedLine === 'data: [DONE]') {
            continue;
          }

          if (trimmedLine.startsWith('data: ')) {
            const jsonStr = trimmedLine.slice(6);
            try {
              const data = JSON.parse(jsonStr);
              const delta = data.choices[0]?.delta;
              
              if (delta) {
                yield {
                  content: delta.content,
                  toolCalls: delta.tool_calls ? delta.tool_calls.map(this.formatToolCall) : undefined,
                  finishReason: data.choices[0]?.finish_reason,
                };
              }
            } catch (error) {
              console.warn('Failed to parse streaming response:', error);
            }
          }
        }
      }
    } catch (error) {
      throw new Error(`Streaming request failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Format tool definitions for OpenAI API
   */
  private formatTools(tools: ToolDefinition[]): any[] {
    return tools.map(tool => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters,
      },
    }));
  }

  /**
   * Format tool call from OpenAI response
   */
  private formatToolCall(toolCall: any): ToolCall {
    return {
      id: toolCall.id,
      type: toolCall.type,
      name: toolCall.function.name,
      arguments: toolCall.function.arguments,
    };
  }

  /**
   * Test API connection
   */
  override async testConnection(): Promise<boolean> {
    try {
      // Send a minimal completion request to test connection
      const testRequest = {
        model: this.model,
        messages: [{ role: 'user' as const, content: 'ping' }],
        max_tokens: 1
      };
      await this.makeRequest('/chat/completions', testRequest);
      return true;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }

  /**
   * Get available models
   */
  async getModels(): Promise<string[]> {
    const response = await this.makeRequest('/models', {});
    return response.data
      .filter((model: any) => model.id.startsWith('gpt-'))
      .map((model: any) => model.id);
  }
}