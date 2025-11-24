/**
 * AI Agent - Main orchestrator that connects AI calls with tool execution
 */

import { OpenAIClient } from "./ai/api-client";
import { ToolRegistry } from "./tools/tool-registry";
import { fileTools } from "../tools/file-operations";
import { searchTools } from "../tools/search-tools";
import { contextTools } from "../tools/context-tools";
import {
  Tool,
  ToolExecutionLog,
  Result,
  UUID,
  ContextOptions,
  ContextStrategy,
} from "../types";
import { AIRequest, AIResponse, AIMessage } from "./ai/types";
import { ProjectContextBuilder } from "../context/context-builder";

// Re-export ContextStrategy for CLI use
export { ContextStrategy } from "../types";

export interface AgentConfig {
  apiKey: string;
  model?: string;
  baseUrl?: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
}

export interface AgentOptions {
  cwd?: string;
  enableFileTools?: boolean;
  enableSearchTools?: boolean;
  enableContextTools?: boolean;
  customTools?: Tool[];
  contextStrategy?: ContextStrategy;
}

export class AIAgent {
  private apiClient: OpenAIClient;
  private toolRegistry: ToolRegistry;
  private config: AgentConfig;
  private options: AgentOptions;

  constructor(config: AgentConfig, options: AgentOptions = {}) {
    this.config = {
      model: "gpt-3.5-turbo",
      temperature: 0.7,
      maxTokens: 4000,
      timeout: 30000,
      ...config,
    };

    this.options = {
      cwd: process.cwd(),
      enableFileTools: true,
      enableSearchTools: true,
      enableContextTools: true,
      contextStrategy: ContextStrategy.STANDARD,
      ...options,
    };

    // Initialize API client
    this.apiClient = new OpenAIClient({
      apiKey: this.config.apiKey,
      model: this.config.model,
      baseUrl: this.config.baseUrl,
      timeout: this.config.timeout,
    });

    // Initialize tool registry
    this.toolRegistry = new ToolRegistry();

    // Register default tools
    this.registerDefaultTools();
  }

  /**
   * Send a message and get streaming response with tool calling support
   */
  async sendMessage(
    message: string,
    callbacks?: {
      onToken?: (token: string) => void;
      onToolCall?: (toolCall: any) => Promise<any>;
      onMessage?: (message: AIMessage) => Promise<void>;
    },
  ): Promise<string> {
    try {
      // Build system message with tools
      const systemMessage = this.buildSystemMessage();

      // Start conversation history
      const messages: AIMessage[] = [systemMessage];

      // Add user message
      const userMessage: AIMessage = {
        role: "user",
        content: message,
      };
      messages.push(userMessage);

      // Create AI request
      const request: AIRequest = {
        messages,
        ...(this.config.temperature && {
          temperature: this.config.temperature,
        }),
        ...(this.config.maxTokens && { maxTokens: this.config.maxTokens }),
        tools: this.getToolDefinitions(),
        toolChoice: "auto",
      };

      // Get streaming AI response
      const response = await this.apiClient.streamCompletion(request);

      let fullContent = "";

      // Process streaming chunks
      for await (const chunk of response) {
        if (chunk.content) {
          fullContent += chunk.content;
          if (callbacks?.onToken) {
            callbacks.onToken(chunk.content);
          }
        }

        if (chunk.toolCalls && chunk.toolCalls.length > 0) {
          // Handle tool calls
          await this.handleToolCalls(chunk.toolCalls, messages);
        }
      }

      return fullContent;
    } catch (error) {
      console.error("❌ Send message failed:", error);
      throw error;
    }
  }

  /**
   * Send a message and get response with tool calling support
   */
  async sendMessageWithTools(
    message: string,
    callbacks?: {
      onMessage?: (message: AIMessage) => Promise<void>;
      onToolCall?: (toolCall: any) => Promise<any>;
    },
  ): Promise<string> {
    try {
      // Build system message with tools
      const systemMessage = this.buildSystemMessage();

      // Start conversation history
      const messages: AIMessage[] = [systemMessage];

      // Add user message
      const userMessage: AIMessage = {
        role: "user",
        content: message,
      };
      messages.push(userMessage);

      // Create AI request
      const request: AIRequest = {
        messages,
        ...(this.config.temperature && {
          temperature: this.config.temperature,
        }),
        ...(this.config.maxTokens && { maxTokens: this.config.maxTokens }),
        tools: this.getToolDefinitions(),
        toolChoice: "auto",
      };

      // Get AI response
      const response = await this.apiClient.completion(request);

      // Add AI response to message history
      const assistantMessage: AIMessage = {
        role: "assistant",
        content: response.content,
        tool_calls: response.toolCalls,
      };
      messages.push(assistantMessage);

      // Notify callback of assistant message
      if (callbacks?.onMessage) {
        await callbacks.onMessage(assistantMessage);
      }

      // Handle tool calls
      if (response.toolCalls && response.toolCalls.length > 0) {
        return await this.handleToolCalls(response.toolCalls, messages);
      }

      return response.content || "No response from AI";
    } catch (error) {
      console.error("❌ Send message with tools failed:", error);
      throw error;
    }
  }
  /**
   * Execute a prompt with tool calling
   */
  async executePrompt(prompt: string, context: any = {}): Promise<string> {
    try {
      // Build system message with tools
      const systemMessage = this.buildSystemMessage();

      // Build user message with context
      const userMessage = this.buildUserMessage(prompt, context);

      // Create AI request
      const request: AIRequest = {
        messages: [systemMessage, userMessage],
        ...(this.config.temperature && {
          temperature: this.config.temperature,
        }),
        ...(this.config.maxTokens && { maxTokens: this.config.maxTokens }),
        tools: this.getToolDefinitions(),
        toolChoice: "auto",
      };

      console.log("🤖 Sending request to AI...");

      // Get AI response
      const response = await this.apiClient.completion(request);

      console.log(`📎 AI responded (${response.usage.totalTokens} tokens)`);

      // Handle tool calls
      if (response.toolCalls && response.toolCalls.length > 0) {
        return await this.handleToolCalls(response.toolCalls, request.messages);
      }

      // Return content if no tool calls
      return response.content || "No response from AI";
    } catch (error) {
      console.error("❌ AI Agent execution failed:", error);
      throw error;
    }
  }

  /**
   * Generate code with AI assistance
   */
  async generateCode(request: string, options: any = {}): Promise<string> {
    const context = {
      operation: "generate",
      ...options,
      cwd: this.options.cwd,
    };

    const prompt =
      `Please generate code based on the following request:\n\n${request}\n\n` +
      `Provide the complete, ready-to-use code. If you need to create files, use the write_file tool. ` +
      `If you need to understand existing code, use the read_file or search_in_files tools first.`;

    return await this.executePrompt(prompt, context);
  }

  /**
   * Analyze code with AI assistance
   */
  async analyzeCode(request: string, options: any = {}): Promise<string> {
    const context = {
      operation: "analyze",
      ...options,
      cwd: this.options.cwd,
    };

    const prompt =
      `Please analyze the code based on the following request:\n\n${request}\n\n` +
      `Use the read_file and search_in_files tools to examine the relevant code. ` +
      `Provide detailed analysis, point out issues, and suggest improvements.`;

    return await this.executePrompt(prompt, context);
  }

  /**
   * Refactor code with AI assistance
   */
  async refactorCode(request: string, options: any = {}): Promise<string> {
    const context = {
      operation: "refactor",
      ...options,
      cwd: this.options.cwd,
    };

    const prompt =
      `Please refactor the code based on the following request:\n\n${request}\n\n` +
      `Use read_file to examine existing code first, then use write_file to create the refactored version. ` +
      `Explain your changes and improvements.`;

    return await this.executePrompt(prompt, context);
  }

  /**
   * Generate documentation with AI assistance
   */
  async generateDocs(request: string, options: any = {}): Promise<string> {
    const context = {
      operation: "docs",
      ...options,
      cwd: this.options.cwd,
    };

    const prompt =
      `Please generate documentation based on the following request:\n\n${request}\n\n` +
      `Use read_file and search_in_files to understand the code structure first. ` +
      `Generate comprehensive documentation in markdown format.`;

    return await this.executePrompt(prompt, context);
  }

  /**
   * Get tool execution logs
   */
  async getToolLogs(
    toolId?: UUID,
    limit: number = 20,
  ): Promise<ToolExecutionLog[]> {
    if (toolId) {
      return await this.toolRegistry.getExecutionLogs(toolId, limit);
    }

    // Get logs from all tools
    const allTools = await this.toolRegistry.list();
    const allLogs: ToolExecutionLog[] = [];

    for (const tool of allTools) {
      const logs = await this.toolRegistry.getExecutionLogs(tool.id, limit);
      allLogs.push(...logs);
    }

    // Sort by timestamp and limit
    return allLogs
      .sort(
        (a, b) =>
          new Date(b.startTime).getTime() - new Date(a.startTime).getTime(),
      )
      .slice(0, limit);
  }

  /**
   * Get tool registry statistics
   */
  async getToolStats() {
    return await this.toolRegistry.getStats();
  }

  /**
   * Register a custom tool
   */
  async registerTool(tool: Tool): Promise<void> {
    await this.toolRegistry.register(tool);
  }

  /**
   * Handle tool calls from AI response
   */
  private async handleToolCalls(
    toolCalls: any[],
    messages: AIMessage[],
  ): Promise<string> {
    console.log(`🔧 AI wants to call ${toolCalls.length} tool(s)`);

    // Execute each tool call
    for (const toolCall of toolCalls) {
      try {
        console.log(`🔧 Calling tool: ${toolCall.name}`);

        // Parse tool arguments
        const args = JSON.parse(toolCall.arguments);

        // Execute the tool
        const result = await this.toolRegistry.executeTool(toolCall.name, args);

        // Add tool result to message history
        const toolMessage: AIMessage = {
          role: "tool",
          content: JSON.stringify(result),
          toolCallId: toolCall.id,
          toolName: toolCall.name,
        };
        messages.push(toolMessage);

        console.log(
          `✅ Tool ${toolCall.name} completed: ${result.success ? "success" : "failed"}`,
        );
      } catch (error) {
        console.error(`❌ Tool ${toolCall.name} failed:`, error);

        // Add error result to message history
        const toolMessage: AIMessage = {
          role: "tool",
          content: JSON.stringify({
            success: false,
            error: error instanceof Error ? error.message : String(error),
          }),
          toolCallId: toolCall.id,
          toolName: toolCall.name,
        };
        messages.push(toolMessage);
      }
    }

    // Make another API call with tool results
    const followUpRequest: AIRequest = {
      messages,
      ...(this.config.temperature && { temperature: this.config.temperature }),
      ...(this.config.maxTokens && { maxTokens: this.config.maxTokens }),
      tools: this.getToolDefinitions(),
      toolChoice: "auto",
    };

    const followUpResponse = await this.apiClient.completion(followUpRequest);

    // Handle additional tool calls recursively
    if (followUpResponse.toolCalls && followUpResponse.toolCalls.length > 0) {
      return await this.handleToolCalls(followUpResponse.toolCalls, messages);
    }

    return followUpResponse.content || "No response from AI";
  }

  /**
   * Legacy method for AIResponse - kept for compatibility
   */
  private async handleToolCallsLegacy(
    response: AIResponse,
    messages: AIMessage[],
  ): Promise<string> {
    console.log(`🔧 AI wants to call ${response.toolCalls.length} tool(s)`);

    // Add AI response to message history
    const assistantMessage: AIMessage = {
      role: "assistant",
      content: response.content,
      tool_calls: response.toolCalls,
    };
    messages.push(assistantMessage);

    // Execute each tool call
    for (const toolCall of response.toolCalls) {
      try {
        console.log(`🔧 Calling tool: ${toolCall.name}`);

        // Parse tool arguments
        const args = JSON.parse(toolCall.arguments);

        // Execute the tool
        const result = await this.toolRegistry.executeTool(toolCall.name, args);

        // Add tool result to message history
        const toolMessage: AIMessage = {
          role: "tool",
          content: JSON.stringify(result),
          toolCallId: toolCall.id,
          toolName: toolCall.name,
        };
        messages.push(toolMessage);

        console.log(
          `✅ Tool ${toolCall.name} completed: ${result.success ? "success" : "failed"}`,
        );
      } catch (error) {
        console.error(`❌ Tool ${toolCall.name} failed:`, error);

        // Add error result to message history
        const toolMessage: AIMessage = {
          role: "tool",
          content: JSON.stringify({
            success: false,
            error: error instanceof Error ? error.message : String(error),
          }),
          toolCallId: toolCall.id,
          toolName: toolCall.name,
        };
        messages.push(toolMessage);
      }
    }

    // Make another API call with tool results
    const followUpRequest: AIRequest = {
      messages,
      ...(this.config.temperature && { temperature: this.config.temperature }),
      ...(this.config.maxTokens && { maxTokens: this.config.maxTokens }),
      tools: this.getToolDefinitions(),
      toolChoice: "auto",
    };

    const followUpResponse = await this.apiClient.completion(followUpRequest);

    // Handle additional tool calls recursively
    if (followUpResponse.toolCalls && followUpResponse.toolCalls.length > 0) {
      return await this.handleToolCalls(followUpResponse.toolCalls, messages);
    }

    return followUpResponse.content || "No response from AI";
  }

  /**
   * Build system message with tool descriptions
   */
  private buildSystemMessage(): AIMessage {
    const tools = this.getToolDefinitions();
    const toolDescriptions = tools
      .map((tool) => `- ${tool.name}: ${tool.description}`)
      .join("\n");

    return {
      role: "system",
      content:
        `You are an AI coding assistant with access to the following tools:\n\n${toolDescriptions}\n\n` +
        `Guidelines:\n` +
        `- **Context First**: Use analyze_project to understand project structure before making changes\n` +
        `- **Smart Code Gen**: Use insights from project analysis to generate contextually relevant code\n` +
        `- **Safety First**: Always read existing files before writing new ones\n` +
        `- **Explain Clearly**: Detail your reasoning and show what changes you're making\n` +
        `- **Complete Solutions**: Provide fully functional code with proper imports and structure\n` +
        `- **Best Practices**: Use get_recommendations for project improvement suggestions\n` +
        `- **Path Handling**: Use relative paths when possible\n` +
        `- **Clarify when needed**: Ask if the request is ambiguous\n` +
        `- **Current Directory**: ${this.options.cwd}`,
    };
  }

  /**
   * Build user message with context
   */
  private buildUserMessage(prompt: string, context: any): AIMessage {
    let content = prompt;

    if (Object.keys(context).length > 0) {
      content += `\n\nContext:\n${JSON.stringify(context, null, 2)}`;
    }

    return {
      role: "user",
      content,
    };
  }

  /**
   * Get tool definitions for AI
   */
  private getToolDefinitions() {
    // For now, return static tool definitions to avoid async complexity
    return [
      {
        name: "read_file",
        description: "Read the contents of a file from the file system",
        parameters: {
          type: "object" as const,
          properties: {
            path: {
              type: "string",
              description: "Path to the file to read (relative or absolute)",
            },
            encoding: {
              type: "string",
              description: "File encoding (default: utf-8)",
            },
          },
          required: ["path"],
        },
      },
      {
        name: "write_file",
        description: "Write content to a file (creates directory if needed)",
        parameters: {
          type: "object" as const,
          properties: {
            path: {
              type: "string",
              description: "Path to the file to write (relative or absolute)",
            },
            content: {
              type: "string",
              description: "Content to write to the file",
            },
            encoding: {
              type: "string",
              description: "File encoding (default: utf-8)",
            },
            createDirs: {
              type: "boolean",
              description:
                "Create parent directories if they don't exist (default: true)",
            },
          },
          required: ["path", "content"],
        },
      },
      {
        name: "search_in_files",
        description:
          "Search for a text pattern in files using grep-like functionality",
        parameters: {
          type: "object" as const,
          properties: {
            pattern: {
              type: "string",
              description: "Text pattern to search for (supports regex)",
            },
            path: {
              type: "string",
              description:
                "Directory or file to search in (default: current directory)",
            },
            filePattern: {
              type: "string",
              description: 'File pattern to match (e.g., "*.ts", "**/*.js")',
            },
            caseSensitive: {
              type: "boolean",
              description: "Case sensitive search (default: false)",
            },
            maxResults: {
              type: "number",
              description: "Maximum number of results to return",
            },
          },
          required: ["pattern"],
        },
      },
      {
        name: "analyze_project",
        description:
          "Analyze project structure, detect languages, dependencies, and provide comprehensive context",
        parameters: {
          type: "object" as const,
          properties: {
            path: {
              type: "string",
              description:
                "Project directory path to analyze (default: current directory)",
            },
            strategy: {
              type: "string",
              description: "Analysis strategy: quick, standard, or deep",
              enum: ["quick", "standard", "deep"],
            },
            max_files: {
              type: "number",
              description: "Maximum number of files to analyze",
            },
          },
          required: [],
        },
      },
      {
        name: "get_recommendations",
        description:
          "Get AI-powered recommendations for project improvements, best practices, and optimizations",
        parameters: {
          type: "object" as const,
          properties: {
            context: {
              type: "object",
              description: "Project context data (from analyze_project tool)",
            },
            focus: {
              type: "string",
              description:
                "Focus area: security, performance, maintainability, or all",
              enum: ["security", "performance", "maintainability", "all"],
            },
          },
          required: ["context"],
        },
      },
    ];
  }

  /**
   * Register default tools
   */
  private async registerDefaultTools(): Promise<void> {
    console.log("📎 Registering default tools...");

    if (this.options.enableFileTools) {
      for (const tool of fileTools) {
        await this.toolRegistry.register(tool);
      }
      console.log(`✅ Registered ${fileTools.length} file tools`);
    }

    if (this.options.enableSearchTools) {
      for (const tool of searchTools) {
        await this.toolRegistry.register(tool);
      }
      console.log(`✅ Registered ${searchTools.length} search tools`);
    }

    if (this.options.enableContextTools) {
      for (const tool of contextTools) {
        await this.toolRegistry.register(tool);
      }
      console.log(`✅ Registered ${contextTools.length} context tools`);
    }

    if (this.options.customTools) {
      for (const tool of this.options.customTools) {
        await this.toolRegistry.register(tool);
      }
      console.log(
        `✅ Registered ${this.options.customTools.length} custom tools`,
      );
    }

    const stats = await this.toolRegistry.getStats();
    console.log(`🎉 Total tools registered: ${stats.total}`);
  }

  /**
   * Test connection to AI API
   */
  async testConnection(): Promise<boolean> {
    try {
      return await this.apiClient.testConnection();
    } catch (error) {
      console.error("❌ Connection test failed:", error);
      return false;
    }
  }

  /**
   * Get current configuration
   */
  getConfig() {
    return { ...this.config };
  }
}
