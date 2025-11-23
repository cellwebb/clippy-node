/**
 * Tool Registry - manages registration and execution of AI tools
 */

import { v4 as uuidv4 } from 'uuid';
import {
  Tool,
  ToolRegistry as IToolRegistry,
  ToolSearchCriteria,
  ToolRegistrationOptions,
  ToolRegistryStats,
  ToolExecutionLog,
  ToolExecutionContext,
  UUID,
  Result
} from '../../types';

export class ToolRegistry implements IToolRegistry {
  private tools: Map<UUID, Tool> = new Map();
  private executionLogs: Map<UUID, ToolExecutionLog[]> = new Map();
  private usageStats: Map<UUID, number> = new Map();

  /**
   * Register a new tool
   */
  async register(tool: Tool, options: ToolRegistrationOptions = {}): Promise<void> {
    const toolId = tool.id;
    
    // Check if tool already exists
    if (this.tools.has(toolId) && !options.override) {
      throw new Error(`Tool with ID ${toolId} already exists. Use override to replace.`);
    }

    // Validate tool structure
    this.validateTool(tool);

    // Validate parameters if requested
    if (options.validateParams !== false) {
      this.validateParameters(tool);
    }

    // Register the tool
    this.tools.set(toolId, {
      ...tool,
      enabled: options.autoEnable !== false // default to enabled
    });

    console.log(`✅ Tool registered: ${tool.name} (${toolId})`);
  }

  /**
   * Unregister a tool
   */
  async unregister(toolId: UUID): Promise<void> {
    if (!this.tools.has(toolId)) {
      throw new Error(`Tool with ID ${toolId} not found`);
    }

    this.tools.delete(toolId);
    this.executionLogs.delete(toolId);
    this.usageStats.delete(toolId);
    
    console.log(`🗑️ Tool unregistered: ${toolId}`);
  }

  /**
   * Get a tool by ID
   */
  async get(toolId: UUID): Promise<Tool | null> {
    return this.tools.get(toolId) || null;
  }

  /**
   * List all registered tools
   */
  async list(criteria: ToolSearchCriteria = {}): Promise<Tool[]> {
    let tools = Array.from(this.tools.values());

    // Apply filters
    if (criteria.category) {
      tools = tools.filter(tool => tool.category === criteria.category);
    }

    if (criteria.enabled !== undefined) {
      tools = tools.filter(tool => tool.enabled === criteria.enabled);
    }

    if (criteria.tags && criteria.tags.length > 0) {
      tools = tools.filter(tool => 
        criteria.tags!.every(tag => tool.tags.includes(tag))
      );
    }

    if (criteria.ids && criteria.ids.length > 0) {
      tools = tools.filter(tool => criteria.ids!.includes(tool.id));
    }

    if (criteria.query) {
      const query = criteria.query.toLowerCase();
      tools = tools.filter(tool => 
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query)
      );
    }

    return tools;
  }

  /**
   * Enable or disable a tool
   */
  async setEnabled(toolId: UUID, enabled: boolean): Promise<void> {
    const tool = this.tools.get(toolId);
    if (!tool) {
      throw new Error(`Tool with ID ${toolId} not found`);
    }

    tool.enabled = enabled;
    console.log(`${enabled ? '✅' : '❌'} Tool ${tool.name} ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Get tool statistics
   */
  async getStats(): Promise<ToolRegistryStats> {
    const tools = Array.from(this.tools.values());
    const enabled = tools.filter(t => t.enabled).length;
    const disabled = tools.length - enabled;

    // Group by category
    const byCategory: Record<string, number> = {};
    tools.forEach(tool => {
      byCategory[tool.category] = (byCategory[tool.category] || 0) + 1;
    });

    // Get most used tools
    const mostUsed = Array.from(this.usageStats.entries())
      .map(([toolId, count]) => {
        const tool = tools.find(t => t.id === toolId);
        return tool ? {
          toolId,
          name: tool.name,
          usageCount: count
        } : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, 10);

    return {
      total: tools.length,
      enabled,
      disabled,
      byCategory,
      mostUsed
    };
  }

  /**
   * Execute a tool and log the result
   */
  async executeTool(
    toolId: UUID, 
    parameters: Record<string, any>, 
    context: ToolExecutionContext = { timestamp: new Date().toISOString() }
  ): Promise<Result<any>> {
    const tool = this.tools.get(toolId);
    if (!tool) {
      return {
        success: false,
        error: new Error(`Tool with ID ${toolId} not found`)
      };
    }

    if (!tool.enabled) {
      return {
        success: false,
        error: new Error(`Tool ${tool.name} is disabled`)
      };
    }

    const startTime = new Date().toISOString();
    const logId = uuidv4();

    try {
      // Validate parameters
      const validationResult = this.validateParameters(tool, parameters);
      if (!validationResult.success) {
        throw validationResult.error;
      }

      // Execute the tool
      const result = await tool.execute(parameters);

      // Update usage stats
      this.usageStats.set(toolId, (this.usageStats.get(toolId) || 0) + 1);

      // Log the execution
      const log: ToolExecutionLog = {
        id: logId,
        toolId,
        status: result.success ? 'completed' : 'failed',
        startTime,
        endTime: new Date().toISOString(),
        parameters,
        result,
        context,
        errorMessage: result.success ? undefined : result.error?.message,
        duration: Date.now() - new Date(startTime).getTime()
      };

      this.addExecutionLog(toolId, log);

      return result;

    } catch (error) {
      const log: ToolExecutionLog = {
        id: logId,
        toolId,
        status: 'failed',
        startTime,
        endTime: new Date().toISOString(),
        parameters,
        context,
        errorMessage: error instanceof Error ? error.message : String(error),
        duration: Date.now() - new Date(startTime).getTime()
      };

      this.addExecutionLog(toolId, log);

      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error))
      };
    }
  }

  /**
   * Get execution logs for a tool
   */
  async getExecutionLogs(toolId: UUID, limit: number = 50): Promise<ToolExecutionLog[]> {
    const logs = this.executionLogs.get(toolId) || [];
    return logs.slice(-limit).reverse();
  }

  /**
   * Clear execution logs for a tool
   */
  async clearExecutionLogs(toolId: UUID): Promise<void> {
    this.executionLogs.delete(toolId);
  }

  /**
   * Validate tool structure
   */
  private validateTool(tool: Tool): void {
    if (!tool.id || !tool.name || !tool.description || !tool.category) {
      throw new Error('Tool must have id, name, description, and category');
    }

    if (!tool.execute || typeof tool.execute !== 'function') {
      throw new Error('Tool must have an execute function');
    }

    if (!Array.isArray(tool.parameters)) {
      throw new Error('Tool parameters must be an array');
    }
  }

  /**
   * Validate tool parameters
   */
  private validateParameters(tool: Tool, parameters?: Record<string, any>): Result<null> {
    if (!parameters) {
      parameters = {};
    }

    // Check required parameters
    const required = tool.parameters.filter(p => p.required);
    for (const param of required) {
      if (!(param.name in parameters)) {
        return {
          success: false,
          error: new Error(`Required parameter '${param.name}' is missing`)
        };
      }
    }

    // Validate parameter types and constraints
    for (const param of tool.parameters) {
      if (param.name in parameters) {
        const value = parameters[param.name];
        const validation = this.validateParameterValue(param, value);
        if (!validation.success) {
          return validation;
        }
      }
    }

    return { success: true };
  }

  /**
   * Validate a single parameter value
   */
  private validateParameterValue(param: any, value: any): Result<null> {
    // Type validation
    if (param.type === 'string' && typeof value !== 'string') {
      return {
        success: false,
        error: new Error(`Parameter '${param.name}' must be a string`)
      };
    }

    if (param.type === 'number' && typeof value !== 'number') {
      return {
        success: false,
        error: new Error(`Parameter '${param.name}' must be a number`)
      };
    }

    if (param.type === 'boolean' && typeof value !== 'boolean') {
      return {
        success: false,
        error: new Error(`Parameter '${param.name}' must be a boolean`)
      };
    }

    if (param.type === 'array' && !Array.isArray(value)) {
      return {
        success: false,
        error: new Error(`Parameter '${param.name}' must be an array`)
      };
    }

    // Constraint validation
    if (param.validation && typeof value === 'number') {
      if (param.validation.minimum !== undefined && value < param.validation.minimum) {
        return {
          success: false,
          error: new Error(`Parameter '${param.name}' must be >= ${param.validation.minimum}`)
        };
      }

      if (param.validation.maximum !== undefined && value > param.validation.maximum) {
        return {
          success: false,
          error: new Error(`Parameter '${param.name}' must be <= ${param.validation.maximum}`)
        };
      }
    }

    if (param.validation && typeof value === 'string') {
      if (param.validation.minLength !== undefined && value.length < param.validation.minLength) {
        return {
          success: false,
          error: new Error(`Parameter '${param.name}' must be at least ${param.validation.minLength} characters`)
        };
      }

      if (param.validation.maxLength !== undefined && value.length > param.validation.maxLength) {
        return {
          success: false,
          error: new Error(`Parameter '${param.name}' must be at most ${param.validation.maxLength} characters`)
        };
      }

      if (param.validation.pattern) {
        const regex = new RegExp(param.validation.pattern);
        if (!regex.test(value)) {
          return {
            success: false,
            error: new Error(`Parameter '${param.name}' does not match required pattern`)
          };
        }
      }
    }

    return { success: true };
  }

  /**
   * Add an execution log
   */
  private addExecutionLog(toolId: UUID, log: ToolExecutionLog): void {
    if (!this.executionLogs.has(toolId)) {
      this.executionLogs.set(toolId, []);
    }
    
    const logs = this.executionLogs.get(toolId)!;
    logs.push(log);
    
    // Keep only last 100 logs per tool
    if (logs.length > 100) {
      logs.splice(0, logs.length - 100);
    }
  }
}