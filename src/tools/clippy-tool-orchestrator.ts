/**
 * 📎 Clippy Tool Orchestrator - Manages All of Clippy's Helpful Tools!
 */

import { ClippyTool, ClippyToolResult } from "../types/clippy-chat";
import { simpleTools } from "./clippy-tools-simple";

export class ClippyToolOrchestrator {
  private tools: Map<string, ClippyTool> = new Map();
  private executionLogs: any[] = [];

  constructor() {
    this.registerDefaultClippyTools();
  }

  /**
   * 📎 Get all available Clippy tools
   */
  getAvailableClippyTools(): ClippyTool[] {
    return Array.from(this.tools.values()).filter((tool) => tool.enabled);
  }

  /**
   * 📎 Get all available tools (alias for consistency)
   */
  listAvailableTools(): Promise<ClippyTool[]> {
    return Promise.resolve(this.getAvailableClippyTools());
  }

  /**
   * 📎 Get a specific Clippy tool by name
   */
  async getTool(toolName: string): Promise<ClippyTool | null> {
    return this.tools.get(toolName) || null;
  }

  /**
   * 📎 Execute a Clippy tool with personality
   */
  async executeClippyTool(
    toolName: string,
    parameters: Record<string, any>,
    onProgress?: (message: string) => void,
  ): Promise<ClippyToolResult> {
    const tool = this.tools.get(toolName);
    if (!tool) {
      return {
        success: false,
        error: `Unknown tool: ${toolName}`,
        clippyMessage:
          "📎 Oh dear! I don't have that tool in my toolbox. Like trying to use a feature that doesn't exist in Office!",
        clippyTip: "Let me show you what tools I do have available!",
      };
    }

    if (!tool.enabled) {
      return {
        success: false,
        error: `Tool ${toolName} is disabled`,
        clippyMessage: `📎 Oops! The ${toolName} tool is currently taking a break - it\'s like when an Office add-in gets disabled!`,
        clippyTip: "I can help you with other tools or suggest alternatives!",
      };
    }

    const startTime = Date.now();

    try {
      // Show execution start
      if (onProgress) {
        onProgress(`📎 Starting ${toolName}...`);
      }

      // Execute the tool
      const result = await tool.execute(parameters);

      const executionTime = Date.now() - startTime;

      // Add Clippy's completion message if not provided
      if (result.success && !result.clippyMessage) {
        result.clippyMessage = `📎 ${toolName} completed successfully! That was satisfying!`;
        result.officeReference =
          "Smooth like using the Office clipboard feature!";
      }

      return result;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      return {
        success: false,
        error: errorMessage,
        clippyMessage: `📎 Oh dear! ${toolName} encountered an error - this is as frustrating as when Word crashes mid-sentence!`,
        clippyTip:
          "Let me help you troubleshoot this or try a different approach!",
        explanation: `The ${toolName} tool failed to execute. This might be due to invalid parameters, permissions, or external issues.`,
      };
    }
  }

  /**
   * 📎 Get execution statistics
   */
  getClippyToolStats(): any {
    const enabledTools = Array.from(this.tools.values()).filter(
      (t) => t.enabled,
    );

    return {
      totalTools: this.tools.size,
      enabledTools: enabledTools.length,
      disabledTools: this.tools.size - enabledTools.length,
      categories: this.getCategoryStats(),
      mostUsed: [], // Would be populated from execution logs
      recentExecutions: this.executionLogs.slice(-10),
    };
  }

  // 📎 Private Methods

  private registerDefaultClippyTools(): void {
    console.log("📎 Registering Clippy's helpful tools...");

    // Register file operation tools
    for (const tool of simpleTools) {
      this.tools.set(tool.name, tool);
      console.log(`📎   ✅ ${tool.name} - ${tool.description}`);
    }

    console.log(
      `📎 All done! Registered ${this.tools.size} Clippy tools ready to help!`,
    );
  }

  private getCategoryStats(): Record<string, number> {
    const stats: Record<string, number> = {};

    for (const tool of this.tools.values()) {
      stats[tool.category] = (stats[tool.category] || 0) + 1;
    }

    return stats;
  }
}

export default ClippyToolOrchestrator;
