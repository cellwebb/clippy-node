/**
 * Core types for AI API clients
 */

export interface AIMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  toolCallId?: string;
  toolName?: string;
  tool_calls?: ToolCall[];
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, {
      type: string;
      description: string;
      enum?: string[];
      items?: {
        type: string;
      };
      required?: boolean;
    }>;
    required: string[];
  };
}

export interface ToolCall {
  id: string;
  type: string;
  name: string;
  arguments: string; // JSON string
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface AIRequest {
  messages: AIMessage[];
  temperature?: number;
  maxTokens?: number;
  tools?: ToolDefinition[];
  toolChoice?: 'auto' | 'none' | { type: 'function'; function: { name: string } };
  stream?: boolean;
}

export interface AIResponse {
  id: string;
  content: string;
  toolCalls: ToolCall[];
  usage: TokenUsage;
  finishReason: string;
}

export interface PartialAIResponse extends Partial<AIResponse> {
  content?: string;
  toolCalls?: ToolCall[];
  finishReason?: string;
}

export interface ApiClientConfig {
  apiKey: string;
  model?: string;
  baseUrl?: string;
  timeout?: number;
}

export interface ApiError {
  message: string;
  type: string;
  code?: string;
  param?: string;
}

export interface ModelInfo {
  id: string;
  created: number;
  owned_by: string;
  object: string;
}

export interface ModelsResponse {
  object: string;
  data: ModelInfo[];
}