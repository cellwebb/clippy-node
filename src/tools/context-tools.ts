/**
 * Context Tools - Project analysis and context awareness tools
 */

import { v4 as uuidv4 } from "uuid";
import { Tool, Result, ContextStrategy } from "../types";
import {
  ProjectContextBuilder,
  ContextOptions,
} from "../context/context-builder";

/**
 * Analyze project structure and context
 */
export const analyzeProjectTool: Tool = {
  id: uuidv4(),
  name: "analyze_project",
  description:
    "Analyze project structure, detect languages, dependencies, and provide comprehensive context",
  category: "utility",
  version: "1.0.0",
  parameters: [
    {
      name: "path",
      type: "string",
      description:
        "Project directory path to analyze (default: current directory)",
      required: false,
      default: ".",
    },
    {
      name: "strategy",
      type: "string",
      description: "Analysis strategy: quick, standard, or deep",
      required: false,
      default: "standard",
      validation: {
        enum: ["quick", "standard", "deep"],
      },
    },
    {
      name: "max_files",
      type: "number",
      description: "Maximum number of files to analyze (default: unlimited)",
      required: false,
      validation: {
        minimum: 1,
        maximum: 10000,
      },
    },
  ],
  execute: async (params: Record<string, any>): Promise<Result<any>> => {
    try {
      const {
        path: projectPath = ".",
        strategy = "standard",
        max_files,
      } = params;

      console.log(`📎 Analyzing project: ${projectPath}`);

      // Create context options
      const contextOptions: ContextOptions = {
        strategy: strategy as ContextStrategy,
        ...(max_files && { maxFiles: max_files }),
      };

      // Build project context
      const contextBuilder = new ProjectContextBuilder();
      const contextResult = await contextBuilder.buildContext(
        projectPath,
        contextOptions,
      );

      if (!contextResult.success) {
        return {
          success: false,
          error: contextResult.error,
        };
      }

      const context = contextResult.data;

      // Create summary response
      const summary = {
        project: {
          name: context.project.metadata.name || "Unknown",
          type: context.project.type.type,
          frameworks: context.project.type.frameworks,
          filesCount: context.project.files.length,
          root: context.project.root,
        },
        languages: context.languages.map((lang) => ({
          name: lang.language,
          files: lang.fileCount,
          lines: lang.linesOfCode,
          confidence: Math.round(lang.confidence * 100),
        })),
        metrics: context.metrics,
        dependencies: {
          directCount: Object.keys(context.dependencies.direct).length,
          devCount: Object.keys(context.dependencies.dev || {}).length,
          vulnerabilityCount: context.dependencies.vulnerabilities.length,
          outdatedCount: context.dependencies.outdated.length,
        },
        configurations: context.configurations.map((config) => ({
          type: config.type,
          format: config.format,
          appliesTo: config.appliesTo,
        })),
        generationInfo: {
          strategy: context.metadata.strategy,
          filesAnalyzed: context.metadata.filesAnalyzed,
          timeMs: context.metadata.generationTime,
        },
      };

      console.log(`✅ Project analysis completed`);

      return {
        success: true,
        data: {
          summary,
          fullContext: contextOptions.strategy === "deep" ? context : undefined,
          insights: generateProjectInsights(context),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  },
  enabled: true,
  tags: ["analyze", "project", "context", "structure"],
  timeout: 30000,
};

/**
 * Get project recommendations based on analysis
 */
export const getRecommendationsTool: Tool = {
  id: uuidv4(),
  name: "get_recommendations",
  description:
    "Get AI-powered recommendations for project improvements, best practices, and optimizations",
  category: "utility",
  version: "1.0.0",
  parameters: [
    {
      name: "context",
      type: "object",
      description: "Project context data (from analyze_project tool)",
      required: true,
    },
    {
      name: "focus",
      type: "string",
      description: "Focus area: security, performance, maintainability, or all",
      required: false,
      default: "all",
      validation: {
        enum: ["security", "performance", "maintainability", "all"],
      },
    },
  ],
  execute: async (params: Record<string, any>): Promise<Result<any>> => {
    try {
      const { context, focus = "all" } = params;

      if (!context || !context.project) {
        return {
          success: false,
          error: new Error("Valid project context is required"),
        };
      }

      console.log(`💡 Generating recommendations for: ${focus}`);

      const recommendations = generateRecommendations(context, focus);

      return {
        success: true,
        data: {
          focus,
          recommendations,
          totalRecommendations: recommendations.length,
          generatedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  },
  enabled: true,
  tags: ["recommendations", "ai", "suggestions", "best-practices"],
  timeout: 10000,
};

/**
 * Generate insights from project context
 */
function generateProjectInsights(context: any): any[] {
  const insights: any[] = [];

  // Language insights
  if (context.languages && context.languages.length > 0) {
    const primaryLanguage = context.languages[0];
    insights.push({
      type: "language",
      title: "Primary Language Detected",
      description: `Project primarily uses ${primaryLanguage.language} with ${primaryLanguage.linesOfCode} lines of code`,
      confidence: primaryLanguage.confidence,
    });
  }

  // Project type insights
  if (context.project.type.frameworks.length > 0) {
    insights.push({
      type: "framework",
      title: "Framework Usage",
      description: `Using ${context.project.type.frameworks.join(", ")} frameworks`,
      frameworks: context.project.type.frameworks,
    });
  }

  // Dependency insights
  const depCount = Object.keys(context.dependencies.direct).length;
  if (depCount > 50) {
    insights.push({
      type: "dependencies",
      title: "High Dependency Count",
      description: `Project has ${depCount} direct dependencies - consider auditing for unused packages`,
      severity: "warning",
    });
  }

  // File structure insights
  const sourceFiles = context.project.files.filter(
    (f: any) => f.category === "source",
  ).length;
  const testFiles = context.project.files.filter(
    (f: any) => f.category === "test",
  ).length;
  const testRatio = sourceFiles > 0 ? (testFiles / sourceFiles) * 100 : 0;

  if (testRatio < 10) {
    insights.push({
      type: "testing",
      title: "Low Test Coverage",
      description: `Only ${Math.round(testRatio)}% of files are test files - consider adding more tests`,
      severity: "info",
    });
  }

  // Configuration insights
  if (context.configurations.length > 0) {
    insights.push({
      type: "configuration",
      title: "Configuration Complexity",
      description: `Project has ${context.configurations.length} configuration files`,
      configs: context.configurations.map((c: any) => c.type),
    });
  }

  return insights;
}

/**
 * Generate recommendations based on project analysis
 */
function generateRecommendations(context: any, focus: string): any[] {
  const recommendations: any[] = [];

  const generateForAll = focus === "all" || focus.includes("maintainability");
  const generateForSecurity = focus === "all" || focus.includes("security");
  const generateForPerformance =
    focus === "all" || focus.includes("performance");

  // Code maintainability recommendations
  if (generateForAll || focus === "maintainability") {
    if (context.languages && context.languages[0]?.language === "javascript") {
      recommendations.push({
        type: "maintainability",
        title: "Upgrade to TypeScript",
        description:
          "Consider migrating JavaScript to TypeScript for better type safety and maintainability",
        priority: "medium",
        effort: "high",
        impact: "high",
      });
    }

    if (context.metrics.totalFiles > 500) {
      recommendations.push({
        type: "maintainability",
        title: "Consider Code Organization",
        description:
          "Large project with many files - consider modularizing and creating clear architectural boundaries",
        priority: "medium",
        effort: "medium",
        impact: "medium",
      });
    }

    if (!context.configurations.some((c: any) => c.type === "linting")) {
      recommendations.push({
        type: "maintainability",
        title: "Add Code Linting",
        description:
          "Add a linter like ESLint to enforce code quality and consistency",
        priority: "high",
        effort: "low",
        impact: "medium",
      });
    }
  }

  // Security recommendations
  if (generateForSecurity) {
    recommendations.push({
      type: "security",
      title: "Regular Security Audits",
      description: "Schedule regular security audits of dependencies and code",
      priority: "medium",
      effort: "medium",
      impact: "high",
    });

    if (!context.configurations.some((c: any) => c.type === "security")) {
      recommendations.push({
        type: "security",
        title: "Add Security Configuration",
        description:
          "Consider adding security-focused tools like npm audit or dependency scanning",
        priority: "medium",
        effort: "low",
        impact: "medium",
      });
    }

    if (context.dependencies.vulnerabilities.length > 0) {
      recommendations.push({
        type: "security",
        title: "Fix Security Vulnerabilities",
        description: `Found ${context.dependencies.vulnerabilities.length} security vulnerabilities - update dependencies immediately`,
        priority: "high",
        effort: "low",
        impact: "high",
      });
    }
  }

  // Performance recommendations
  if (generateForPerformance) {
    recommendations.push({
      type: "performance",
      title: "Performance Monitoring",
      description:
        "Add performance monitoring to track bottlenecks and optimize slow operations",
      priority: "medium",
      effort: "medium",
      impact: "medium",
    });

    if (context.dependencies.outdated.length > 10) {
      recommendations.push({
        type: "performance",
        title: "Update Dependencies",
        description:
          "Many dependencies are outdated - updates may include performance improvements",
        priority: "medium",
        effort: "medium",
        impact: "medium",
      });
    }
  }

  return recommendations;
}

// Export all context tools as an array for easy registration
export const contextTools = [analyzeProjectTool, getRecommendationsTool];
