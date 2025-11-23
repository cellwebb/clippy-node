import { AIRequest, AIResponse, ToolDefinition } from './types';

/**
 * Abstract base class for AI API clients
 */
export abstract class BaseApiClient {
  protected readonly timeout: number;

  constructor(config: { timeout?: number } = {}) {
    this.timeout = config.timeout || 30000; // Default 30 seconds
  }

  /**
   * Abstract method to be implemented by concrete API clients
   */
  abstract completion(request: AIRequest): Promise<AIResponse>;

  /**
   * Abstract method for streaming completion (optional)
   */
  async *streamCompletion(request: AIRequest): AsyncGenerator<Partial<AIResponse>, void, unknown> {
    throw new Error('Streaming not implemented for this client');
  }

  /**
   * Abstract method to test API connection
   */
  abstract testConnection(): Promise<boolean>;

  /**
   * Create timeout promise for request cancellation
   */
  protected createTimeoutPromise(): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error(`Request timed out after ${this.timeout}ms`));
      }, this.timeout);
    });
  }

  /**
   * Execute request with timeout
   */
  protected async executeWithTimeout<T>(
    requestPromise: Promise<T>
  ): Promise<T> {
    return Promise.race([requestPromise, this.createTimeoutPromise()]);
  }

  /**
   * Validate request parameters
   */
  protected validateRequest(request: AIRequest): void {
    if (!request.messages || request.messages.length === 0) {
      throw new Error('Messages array is required and cannot be empty');
    }

    for (const message of request.messages) {
      if (!message.role || !message.content) {
        throw new Error('Each message must have a role and content');
      }
      if (!['system', 'user', 'assistant', 'tool'].includes(message.role)) {
        throw new Error(`Invalid message role: ${message.role}`);
      }
    }

    if (request.temperature !== undefined && (request.temperature < 0 || request.temperature > 2)) {
      throw new Error('Temperature must be between 0 and 2');
    }

    if (request.maxTokens !== undefined && request.maxTokens <= 0) {
      throw new Error('Max tokens must be greater than 0');
    }

    if (request.tools) {
      this.validateTools(request.tools);
    }
  }

  /**
   * Validate tool definitions
   */
  protected validateTools(tools: ToolDefinition[]): void {
    const toolNames = new Set<string>();

    for (const tool of tools) {
      if (!tool.name || !tool.description || !tool.parameters) {
        throw new Error('Each tool must have name, description, and parameters');
      }

      if (toolNames.has(tool.name)) {
        throw new Error(`Duplicate tool name: ${tool.name}`);
      }
      toolNames.add(tool.name);

      // Validate JSON schema structure
      if (!tool.parameters.type || tool.parameters.type !== 'object') {
        throw new Error(`Tool parameters must be of type 'object' for tool: ${tool.name}`);
      }
    }
  }

  /**
   * Extract content from tool call results for message history
   */
  protected formatToolResult(toolName: string, result: any): string {
    return JSON.stringify({
      tool: toolName,
      result,
    });
  }

  /**
   * Create system message for tool description
   */
  protected createToolSystemMessage(tools: ToolDefinition[]): string {
    const toolDescriptions = tools
      .map(tool => `- ${tool.name}: ${tool.description}`)
      .join('\n');
    
    return `You have access to the following tools:\n${toolDescriptions}\n\n` +
      `When you need to use a tool, respond with a tool call in the specified format.`;
  }
}