/**
 * @module tool
 * @description Type definitions for AI agent tools and tool management
 */

import { UUID, Timestamp, Metadata, JsonValue, Result, Status } from "./common";

/**
 * Parameter definition for a tool
 * @example
 * ```typescript
 * const param: ToolParameter = {
 *   name: 'temperature',
 *   type: 'number',
 *   description: 'Sampling temperature for the model',
 *   required: false,
 *   default: 0.7,
 *   minimum: 0,
 *   maximum: 2
 * };
 * ```
 */
export interface ToolParameter {
  /** Parameter name */
  name: string;
  /** Parameter data type */
  type: "string" | "number" | "boolean" | "array" | "object";
  /** Human-readable description */
  description: string;
  /** Whether this parameter is required */
  required: boolean;
  /** Default value if not provided */
  default?: JsonValue;
  /** Validation constraints */
  validation?: {
    /** Minimum value for numbers */
    minimum?: number;
    /** Maximum value for numbers */
    maximum?: number;
    /** Minimum length for strings/arrays */
    minLength?: number;
    /** Maximum length for strings/arrays */
    maxLength?: number;
    /** Allowed values (enum) */
    enum?: JsonValue[];
    /** Regex pattern for strings */
    pattern?: string;
  };
}

/**
 * Defines a tool that the AI agent can execute
 * @example
 * ```typescript
 * const fileTool: Tool = {
 *   id: 'file-reader',
 *   name: 'File Reader',
 *   description: 'Read the contents of a file from the file system',
 *   category: 'file-system',
 *   version: '1.0.0',
 *   parameters: [
 *     {
 *       name: 'path',
 *       type: 'string',
 *       description: 'Path to the file to read',
 *       required: true
 *     }
 *   ],
 *   execute: async (params) => {
 *     const content = await fs.readFile(params.path, 'utf-8');
 *     return { success: true, data: content };
 *   },
 *   enabled: true,
 *   tags: ['file', 'read', 'fs']
 * };
 * ```
 */
export interface Tool {
  /** Unique identifier for the tool */
  id: UUID;
  /** Human-readable name */
  name: string;
  /** Detailed description of what the tool does */
  description: string;
  /** Tool category for organization */
  category: string;
  /** Tool version */
  version: string;
  /** Parameters that the tool accepts */
  parameters: ToolParameter[];
  /** Function that executes the tool logic */
  execute: (params: Record<string, JsonValue>) => Promise<Result<JsonValue>>;
  /** Whether the tool is currently enabled */
  enabled: boolean;
  /** Tags for search and filtering */
  tags: string[];
  /** Additional metadata */
  metadata?: Metadata;
  /** Tool execution timeout in milliseconds */
  timeout?: number;
  /** Maximum number of concurrent executions */
  maxConcurrent?: number;
}

/**
 * Tool execution context information
 * @example
 * ```typescript
 * const context: ToolExecutionContext = {
 *   userId: 'user-123',
 *   sessionId: 'session-456',
 *   requestId: 'req-789',
 *   timestamp: '2023-12-01T10:30:00.000Z',
 *   environment: 'production'
 * };
 * ```
 */
export interface ToolExecutionContext {
  /** User ID who initiated the execution */
  userId?: UUID;
  /** Session ID for the conversation */
  sessionId?: UUID;
  /** Request ID for tracking */
  requestId?: UUID;
  /** Execution timestamp */
  timestamp: Timestamp;
  /** Environment (development, staging, production) */
  environment?: string;
}

/**
 * Tool registration options
 * @example
 * ```typescript
 * const options: ToolRegistrationOptions = {
 *   override: false,
 *   validateParams: true,
 *   autoEnable: true,
 *   category: 'custom'
 * };
 * ```
 */
export interface ToolRegistrationOptions {
  /** Whether to override existing tool with same ID */
  override?: boolean;
  /** Whether to validate parameters on registration */
  validateParams?: boolean;
  /** Whether to automatically enable the tool */
  autoEnable?: boolean;
  /** Custom category if different from tool.category */
  category?: string;
}

/**
 * Tool search criteria
 * @example
 * ```typescript
 * const criteria: ToolSearchCriteria = {
 *   category: 'file-system',
 *   tags: ['read'],
 *   enabled: true,
 *   query: 'file reader'
 * };
 * ```
 */
export interface ToolSearchCriteria {
  /** Filter by category */
  category?: string;
  /** Filter by tags (must match all) */
  tags?: string[];
  /** Filter by enabled status */
  enabled?: boolean;
  /** Text search query */
  query?: string;
  /** Specific tool IDs */
  ids?: UUID[];
}

/**
 * Tool registry interface for managing tools
 */
export interface ToolRegistry {
  /**
   * Register a new tool
   * @param tool - The tool to register
   * @param options - Registration options
   */
  register(tool: Tool, options?: ToolRegistrationOptions): Promise<void>;

  /**
   * Unregister a tool
   * @param toolId - ID of the tool to unregister
   */
  unregister(toolId: UUID): Promise<void>;

  /**
   * Get a tool by ID
   * @param toolId - ID of the tool to retrieve
   */
  get(toolId: UUID): Promise<Tool | null>;

  /**
   * List all registered tools
   * @param criteria - Search criteria
   */
  list(criteria?: ToolSearchCriteria): Promise<Tool[]>;

  /**
   * Enable or disable a tool
   * @param toolId - ID of the tool
   * @param enabled - New enabled state
   */
  setEnabled(toolId: UUID, enabled: boolean): Promise<void>;

  /**
   * Get tool statistics
   */
  getStats(): Promise<ToolRegistryStats>;
}

/**
 * Tool registry statistics
 */
export interface ToolRegistryStats {
  /** Total number of registered tools */
  total: number;
  /** Number of enabled tools */
  enabled: number;
  /** Number of disabled tools */
  disabled: number;
  /** Tools by category */
  byCategory: Record<string, number>;
  /** Most used tools */
  mostUsed: Array<{
    toolId: UUID;
    name: string;
    usageCount: number;
  }>;
}

/**
 * Tool execution log entry
 * @example
 * ```typescript
 * const logEntry: ToolExecutionLog = {
 *   id: 'log-123',
 *   toolId: 'file-reader',
 *   status: 'completed',
 *   startTime: '2023-12-01T10:30:00.000Z',
 *   endTime: '2023-12-01T10:30:01.500Z',
 *   parameters: { path: '/tmp/file.txt' },
 *   result: { success: true, data: 'file content' },
 *   context: { userId: 'user-123' }
 * };
 * ```
 */
export interface ToolExecutionLog {
  /** Unique log entry ID */
  id: UUID;
  /** Tool ID that was executed */
  toolId: UUID;
  /** Execution status */
  status: Status;
  /** Start timestamp */
  startTime: Timestamp;
  /** End timestamp */
  endTime?: Timestamp;
  /** Execution parameters */
  parameters: Record<string, JsonValue>;
  /** Execution result */
  result?: Result<JsonValue>;
  /** Execution context */
  context: ToolExecutionContext;
  /** Error message if failed */
  errorMessage?: string;
  /** Execution duration in milliseconds */
  duration?: number;
}

/**
 * Tool manager interface for high-level tool operations
 */
export interface ToolManager {
  /** Tool registry instance */
  registry: ToolRegistry;

  /**
   * Execute a tool by ID
   * @param toolId - ID of the tool to execute
   * @param parameters - Tool parameters
   * @param context - Execution context
   */
  execute(
    toolId: UUID,
    parameters: Record<string, JsonValue>,
    context?: ToolExecutionContext,
  ): Promise<Result<JsonValue>>;

  /**
   * Get execution logs for a tool
   * @param toolId - Tool ID
   * @param limit - Maximum number of logs to return
   */
  getExecutionLogs(toolId: UUID, limit?: number): Promise<ToolExecutionLog[]>;

  /**
   * Clear execution logs for a tool
   * @param toolId - Tool ID
   */
  clearExecutionLogs(toolId: UUID): Promise<void>;
}

/**
 * Built-in tool categories
 */
export enum ToolCategory {
  /** File system operations */
  FILE_SYSTEM = "file-system",
  /** Database operations */
  DATABASE = "database",
  /** Network requests */
  NETWORK = "network",
  /** Data processing */
  DATA_PROCESSING = "data-processing",
  /** AI/ML operations */
  AI_ML = "ai-ml",
  /** Utility functions */
  UTILITY = "utility",
  /** Custom user tools */
  CUSTOM = "custom",
}

/**
 * Tool execution permission levels
 */
export enum ToolPermission {
  /** Anyone can execute */
  PUBLIC = "public",
  /** Requires authentication */
  AUTHENTICATED = "authenticated",
  /** Requires specific role */
  ROLE_BASED = "role-based",
  /** Admin only */
  ADMIN = "admin",
}
