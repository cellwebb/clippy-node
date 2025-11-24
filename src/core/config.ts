/**
 * Configuration Manager - handles API keys, settings, and user preferences
 */

import fs from "fs-extra";
import path from "path";
import os from "os";
import { Result } from "../types";

export interface AgentConfig {
  apiKey: string;
  model?: string;
  baseUrl?: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
  [key: string]: any;
}

export interface GlobalConfig {
  defaultModel?: string;
  defaultProvider?: "openai" | "anthropic";
  enableTelemetry?: boolean;
  logLevel?: "debug" | "info" | "warn" | "error";
  tools?: {
    enableFileTools?: boolean;
    enableSearchTools?: boolean;
    enableGitTools?: boolean;
    enableBuildTools?: boolean;
  };
  ui?: {
    colorful?: boolean;
    showProgress?: boolean;
    verbose?: boolean;
  };
}

export class ConfigManager {
  private configDir: string;
  private configFile: string;
  private envVars: Record<string, string> = {};

  constructor(configDir?: string) {
    // Default config directory in user's home
    this.configDir = configDir || path.join(os.homedir(), ".ai-coding-agent");
    this.configFile = path.join(this.configDir, "config.json");

    // Load environment variables
    this.loadEnvironmentVariables();
  }

  /**
   * Get API configuration for a specific provider
   */
  async getApiConfig(
    provider: string = "openai",
  ): Promise<Result<AgentConfig>> {
    try {
      // Try environment variables first
      let config: Partial<AgentConfig> = {};

      if (provider === "openai") {
        if (this.envVars.OPENAI_API_KEY) {
          config.apiKey = this.envVars.OPENAI_API_KEY;
        }
        if (this.envVars.OPENAI_MODEL) {
          config.model = this.envVars.OPENAI_MODEL;
        }
        if (this.envVars.OPENAI_BASE_URL) {
          config.baseUrl = this.envVars.OPENAI_BASE_URL;
        }
      } else if (provider === "anthropic") {
        if (this.envVars.ANTHROPIC_API_KEY) {
          config.apiKey = this.envVars.ANTHROPIC_API_KEY;
        }
      }

      // Load from config file if not found in environment
      const fileConfig = await this.loadConfig();
      if (!config.apiKey && fileConfig[provider]?.apiKey) {
        config = { ...config, ...fileConfig[provider] };
      }

      if (!config.apiKey) {
        return {
          success: false,
          error: new Error(
            `API key not found for provider: ${provider}. Please set ${provider.toUpperCase()}_API_KEY environment variable or configure in settings.`,
          ),
        };
      }

      // Apply defaults
      const defaultConfig: AgentConfig = {
        apiKey: config.apiKey!,
        model: config.model || "gpt-3.5-turbo",
        baseUrl: config.baseUrl,
        temperature: config.temperature || 0.7,
        maxTokens: config.maxTokens || 4000,
        timeout: config.timeout || 30000,
      };

      return {
        success: true,
        data: defaultConfig,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  }

  /**
   * Get global configuration
   */
  async getGlobalConfig(): Promise<Result<GlobalConfig>> {
    try {
      const fileConfig = await this.loadConfig();

      const defaultConfig: GlobalConfig = {
        defaultModel: "gpt-3.5-turbo",
        defaultProvider: "openai",
        enableTelemetry: false,
        logLevel: "info",
        tools: {
          enableFileTools: true,
          enableSearchTools: true,
          enableGitTools: false,
          enableBuildTools: false,
        },
        ui: {
          colorful: true,
          showProgress: true,
          verbose: false,
        },
      };

      const config = { ...defaultConfig, ...fileConfig.global };

      return {
        success: true,
        data: config,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  }

  /**
   * Save configuration to file
   */
  async saveConfig(
    provider: string,
    config: Partial<AgentConfig>,
  ): Promise<Result<void>> {
    try {
      // Ensure config directory exists
      await fs.ensureDir(this.configDir);

      // Load existing config
      const existingConfig = await this.loadConfig();

      // Update provider config
      existingConfig[provider] = { ...existingConfig[provider], ...config };

      // Write to file
      await fs.writeJson(this.configFile, existingConfig, { spaces: 2 });

      console.log(`✅ Configuration saved for ${provider}`);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  }

  /**
   * Save global configuration
   */
  async saveGlobalConfig(config: Partial<GlobalConfig>): Promise<Result<void>> {
    try {
      // Ensure config directory exists
      await fs.ensureDir(this.configDir);

      // Load existing config
      const existingConfig = await this.loadConfig();

      // Update global config
      existingConfig.global = { ...existingConfig.global, ...config };

      // Write to file
      await fs.writeJson(this.configFile, existingConfig, { spaces: 2 });

      console.log("✅ Global configuration saved");

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  }

  /**
   * Load configuration from file
   */
  private async loadConfig(): Promise<any> {
    try {
      if (await fs.pathExists(this.configFile)) {
        return await fs.readJson(this.configFile);
      }
      return {};
    } catch (error) {
      console.warn("Failed to load config file:", error);
      return {};
    }
  }

  /**
   * Load environment variables
   */
  private loadEnvironmentVariables(): void {
    // Load from .env file if it exists
    const envPath = path.join(process.cwd(), ".env");
    if (fs.existsSync(envPath)) {
      require("dotenv").config({ path: envPath });
    }

    // Store relevant environment variables
    this.envVars = {
      OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",
      OPENAI_MODEL: process.env.OPENAI_MODEL || "",
      OPENAI_BASE_URL: process.env.OPENAI_BASE_URL || "",
      ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY || "",
      AI_CODING_AGENT_LOG_LEVEL:
        process.env.AI_CODING_AGENT_LOG_LEVEL || "info",
    };
  }

  /**
   * Initialize configuration (create config file if it doesn't exist)
   */
  async initialize(): Promise<Result<void>> {
    try {
      // Ensure config directory exists
      await fs.ensureDir(this.configDir);

      // Create default config file if it doesn't exist
      if (!(await fs.pathExists(this.configFile))) {
        const defaultConfig = {
          global: {
            defaultModel: "gpt-3.5-turbo",
            defaultProvider: "openai",
            enableTelemetry: false,
            logLevel: "info",
            tools: {
              enableFileTools: true,
              enableSearchTools: true,
              enableGitTools: false,
              enableBuildTools: false,
            },
            ui: {
              colorful: true,
              showProgress: true,
              verbose: false,
            },
          },
        };

        await fs.writeJson(this.configFile, defaultConfig, { spaces: 2 });
        console.log(`📎 Created default config at ${this.configFile}`);
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  }

  /**
   * Get config file path
   */
  getConfigPath(): string {
    return this.configFile;
  }

  /**
   * Validate API key format for different providers
   */
  validateApiKey(provider: string, apiKey: string): boolean {
    if (!apiKey || typeof apiKey !== "string") {
      return false;
    }

    switch (provider) {
      case "openai":
        // OpenAI keys start with 'sk-' and are typically 51 characters
        return apiKey.startsWith("sk-") && apiKey.length >= 20;

      case "anthropic":
        // Anthropic keys start with 'sk-ant-' and are longer
        return apiKey.startsWith("sk-ant-") && apiKey.length >= 20;

      default:
        return apiKey.length >= 10; // Basic validation for unknown providers
    }
  }

  /**
   * Get configuration summary
   */
  async getConfigSummary(): Promise<Result<string>> {
    try {
      const globalConfig = await this.getGlobalConfig();
      const openaiConfig = await this.getApiConfig("openai");
      const anthropicConfig = await this.getApiConfig("anthropic");

      let summary = "📎 AI Coding Agent Configuration:\n\n";

      summary += `Provider: ${globalConfig.data?.defaultProvider || "openai"}\n`;
      summary += `Model: ${globalConfig.data?.defaultModel || "gpt-3.5-turbo"}\n`;
      summary += `Log Level: ${globalConfig.data?.logLevel || "info"}\n`;
      summary += `Telemetry: ${globalConfig.data?.enableTelemetry ? "enabled" : "disabled"}\n\n`;

      summary += "API Keys:\n";
      summary += `  OpenAI: ${openaiConfig.success ? "✅ configured" : "❌ missing"}\n`;
      summary += `  Anthropic: ${anthropicConfig.success ? "✅ configured" : "❌ missing"}\n\n`;

      summary += "Enabled Tools:\n";
      const tools = globalConfig.data?.tools;
      summary += `  File Operations: ${tools?.enableFileTools ? "✅" : "❌"}\n`;
      summary += `  Search Tools: ${tools?.enableSearchTools ? "✅" : "❌"}\n`;
      summary += `  Git Tools: ${tools?.enableGitTools ? "✅" : "❌"}\n`;
      summary += `  Build Tools: ${tools?.enableBuildTools ? "✅" : "❌"}\n`;

      summary += `\nConfig File: ${this.configFile}`;

      return {
        success: true,
        data: summary,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  }
}
