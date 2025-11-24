/**
 * Context Builder - Orchestrates project context generation
 */

import fs from "fs-extra";
import path from "path";
import {
  ProjectContext,
  ContextStrategy,
  Result,
  FileCategory,
  CodeMetrics,
  ComplexityMetrics,
  ContextOptions,
} from "../types";
import { ProjectScanner } from "./project-scanner";
import { LanguageDetector } from "../languages/language-detector";
import { DependencyAnalyzer } from "./dependency-analyzer";

// Re-export for external use
export { ContextOptions, ContextStrategy } from "../types";

/**
 * Builds comprehensive project context for AI analysis
 */
export class ProjectContextBuilder {
  private scanner: ProjectScanner;
  private languageDetector: LanguageDetector;
  private dependencyAnalyzer: DependencyAnalyzer;

  constructor() {
    this.scanner = new ProjectScanner();
    this.languageDetector = new LanguageDetector();
    this.dependencyAnalyzer = new DependencyAnalyzer();
  }

  /**
   * Build complete project context
   */
  async buildContext(
    rootDir: string = process.cwd(),
    options: ContextOptions = {
      strategy: ContextStrategy.STANDARD,
    },
  ): Promise<Result<ProjectContext>> {
    try {
      console.log(`📎 Building project context for: ${rootDir}`);
      const startTime = Date.now();

      // Step 1: Scan project structure
      const projectResult = await this.scanner.scanProject(rootDir, options);
      if (!projectResult.success) {
        return {
          success: false,
          error: projectResult.error,
        };
      }
      const project = projectResult.data;

      // Step 2: Detect programming languages
      const languagesResult = await this.languageDetector.detectLanguages(
        project.files,
      );
      if (!languagesResult.success) {
        return {
          success: false,
          error: languagesResult.error,
        };
      }
      const languages = languagesResult.data;

      // Step 3: Analyze dependencies (if requested)
      let dependencies = this.createEmptyDependencyAnalysis();
      if (options.analyzeDependencies !== false) {
        const depResult = await this.dependencyAnalyzer.analyzeDependencies(
          rootDir,
          project.metadata,
        );
        if (depResult.success) {
          dependencies = depResult.data;
        }
      }

      // Step 4: Extract configuration files
      const configurations = await this.extractConfigurations(
        rootDir,
        project.files,
        options,
      );

      // Step 5: Calculate code metrics (if requested)
      let metrics = this.createEmptyMetrics();
      if (options.calculateMetrics !== false) {
        metrics = await this.calculateCodeMetrics(project.files, languages);
      }

      const context: ProjectContext = {
        project,
        languages,
        dependencies,
        configurations,
        metrics,
        lastUpdated: new Date().toISOString(),
        metadata: {
          generationTime: Date.now() - startTime,
          filesAnalyzed: project.files.length,
          strategy: options.strategy,
        },
      };

      console.log(`✅ Context built in ${context.metadata.generationTime}ms`);
      console.log(
        `📊 Analyzed ${context.metadata.filesAnalyzed} files, ${languages.length} languages`,
      );

      return {
        success: true,
        data: context,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  }

  /**
   * Build quick context (minimal scanning)
   */
  async buildQuickContext(
    rootDir: string = process.cwd(),
  ): Promise<Result<ProjectContext>> {
    return await this.buildContext(rootDir, {
      strategy: ContextStrategy.QUICK,
      maxFiles: 50,
      analyzeDependencies: false,
      calculateMetrics: false,
    });
  }

  /**
   * Build deep context (comprehensive analysis)
   */
  async buildDeepContext(
    rootDir: string = process.cwd(),
  ): Promise<Result<ProjectContext>> {
    return await this.buildContext(rootDir, {
      strategy: ContextStrategy.DEEP,
      includeContents: true,
      analyzeDependencies: true,
      calculateMetrics: true,
    });
  }

  /**
   * Extract and parse configuration files
   */
  private async extractConfigurations(
    rootDir: string,
    files: any[],
    options: ContextOptions,
  ): Promise<any[]> {
    const configurations: any[] = [];

    const configFiles = files.filter(
      (file) => file.category === FileCategory.CONFIG,
    );

    for (const file of configFiles) {
      try {
        const config = await this.extractConfiguration(file, rootDir, options);
        if (config) {
          configurations.push(config);
        }
      } catch (error) {
        // Skip invalid config files
        continue;
      }
    }

    return configurations;
  }

  /**
   * Extract single configuration file
   */
  private async extractConfiguration(
    file: any,
    rootDir: string,
    options: ContextOptions,
  ): Promise<any | null> {
    const filePath = path.join(rootDir, file.path);
    const config = {
      path: file.path,
      format: this.getConfigFormat(file.path),
      type: this.getConfigType(file.path),
      content: {},
      appliesTo: [],
    };

    try {
      // Read and parse configuration
      const content = await fs.readFile(filePath, "utf-8");

      switch (config.format) {
        case "json":
          config.content = JSON.parse(content);
          break;
        case "yaml":
        case "yml":
          // Would use yaml parser in production
          console.log(`🔧 YAML support not implemented for ${file.path}`);
          break;
        case "toml":
          // Would use toml parser in production
          console.log(`🔧 TOML support not implemented for ${file.path}`);
          break;
        default:
          config.content = { raw: content };
      }

      // Determine what this config applies to
      config.appliesTo = this.getConfigAppliesTo(file.path, file.language);

      return config;
    } catch (error) {
      console.warn(`⚠️ Failed to parse config file ${file.path}:`, error);
      return null;
    }
  }

  /**
   * Get configuration file format from extension
   */
  private getConfigFormat(filePath: string): string {
    const ext = path.extname(filePath).toLowerCase();

    switch (ext) {
      case ".json":
        return "json";
      case ".yaml":
      case ".yml":
        return "yaml";
      case ".toml":
        return "toml";
      case ".xml":
        return "xml";
      case ".ini":
        return "ini";
      case ".properties":
        return "properties";
      default:
        return "text";
    }
  }

  /**
   * Get configuration type from filename
   */
  private getConfigType(filePath: string): string {
    const lowerPath = filePath.toLowerCase();

    if (lowerPath.includes("package.json")) return "package";
    if (lowerPath.includes("tsconfig")) return "typescript";
    if (lowerPath.includes("webpack.config")) return "webpack";
    if (lowerPath.includes("vite.config")) return "vite";
    if (lowerPath.includes("jest.config")) return "testing";
    if (lowerPath.includes("eslint")) return "linting";
    if (lowerPath.includes("prettier")) return "formatting";
    if (lowerPath.includes("docker-compose")) return "docker";
    if (lowerPath.includes("dockerfile")) return "docker";
    if (lowerPath.includes("github")) return "ci_cd";
    if (lowerPath.includes("gitlab")) return "ci_cd";
    if (lowerPath.includes(".env")) return "environment";

    return "other";
  }

  /**
   * Determine what a configuration applies to
   */
  private getConfigAppliesTo(filePath: string, language?: string): string[] {
    const appliesTo: string[] = [];

    if (language) {
      appliesTo.push(language);
    }

    const lowerPath = filePath.toLowerCase();
    if (lowerPath.includes("typescript") || lowerPath.endsWith(".ts")) {
      appliesTo.push("typescript");
    }
    if (lowerPath.includes("react") || lowerPath.includes("jsx")) {
      appliesTo.push("react");
    }
    if (lowerPath.includes("vue")) {
      appliesTo.push("vue");
    }
    if (lowerPath.includes("angular")) {
      appliesTo.push("angular");
    }

    return appliesTo.length > 0 ? appliesTo : ["general"];
  }

  /**
   * Calculate code metrics
   */
  private async calculateCodeMetrics(
    files: any[],
    languages: any[],
  ): Promise<CodeMetrics> {
    const sourceFiles = files.filter(
      (file) => file.category === FileCategory.SOURCE,
    );
    const totalLines = await this.calculateTotalLines(sourceFiles);
    const filesByCategory = this.countFilesByCategory(files);

    const metrics: CodeMetrics = {
      totalLinesOfCode: totalLines,
      totalFiles: files.length,
      filesByCategory,
      averageFileSize: Math.round(
        files.reduce((sum, f) => sum + f.size, 0) / files.length,
      ),
      largestFile: files.reduce((largest, current) =>
        current.size > largest.size ? current : largest,
      ),
      mostRecent: files.sort(
        (a, b) =>
          new Date(b.lastModified).getTime() -
          new Date(a.lastModified).getTime(),
      )[0],
    };

    return metrics;
  }

  /**
   * Calculate total lines of code
   */
  private async calculateTotalLines(files: any[]): Promise<number> {
    let totalLines = 0;
    let processed = 0;
    const maxFilesToAnalyze = 100; // Limit for performance

    for (const file of files.slice(0, maxFilesToAnalyze)) {
      try {
        if (file.size < 1024 * 1024) {
          // Skip files > 1MB
          const content = await fs.readFile(file.absolutePath, "utf-8");
          totalLines += content.split("\n").length;
          processed++;
        }
      } catch (error) {
        // Skip unreadable files
        continue;
      }
    }

    if (files.length > maxFilesToAnalyze) {
      // Estimate lines for remaining files
      const avgLinesPerFile = processed > 0 ? totalLines / processed : 100;
      totalLines += Math.round(
        avgLinesPerFile * (files.length - maxFilesToAnalyze),
      );
    }

    return totalLines;
  }

  /**
   * Count files by category
   */
  private countFilesByCategory(files: any[]): Record<FileCategory, number> {
    const counts: Record<string, number> = {};

    for (const file of files) {
      counts[file.category] = (counts[file.category] || 0) + 1;
    }

    // Ensure all categories are present
    for (const category of Object.values(FileCategory)) {
      if (!counts[category]) {
        counts[category] = 0;
      }
    }

    return counts as Record<FileCategory, number>;
  }

  /**
   * Create empty dependency analysis
   */
  private createEmptyDependencyAnalysis(): any {
    return {
      direct: {},
      transitive: {},
      dev: {},
      peer: {},
      optional: {},
      vulnerabilities: [],
      outdated: [],
    };
  }

  /**
   * Create empty code metrics
   */
  private createEmptyMetrics(): CodeMetrics {
    return {
      totalLinesOfCode: 0,
      totalFiles: 0,
      filesByCategory: {} as Record<FileCategory, number>,
      averageFileSize: 0,
      largestFile: {
        path: "",
        absolutePath: "",
        extension: "",
        size: 0,
        lastModified: "",
        isDirectory: false,
        category: FileCategory.UNKNOWN,
      },
      mostRecent: {
        path: "",
        absolutePath: "",
        extension: "",
        size: 0,
        lastModified: "",
        isDirectory: false,
        category: FileCategory.UNKNOWN,
      },
    };
  }

  /**
   * Get context summary as string
   */
  getContextSummary(context: ProjectContext): string {
    const lines: string[] = [];

    lines.push(`📎 Project: ${context.project.metadata.name || "Unknown"}`);
    lines.push(
      `📂 Type: ${context.project.type.type} (${context.project.type.frameworks.join(", ")})`,
    );
    lines.push(`📊 Files: ${context.metadata.filesAnalyzed} total`);

    const primaryLanguage = this.languageDetector.getPrimaryLanguage(
      context.languages,
    );
    if (primaryLanguage) {
      lines.push(
        `🔤 Language: ${primaryLanguage.language} (${primaryLanguage.linesOfCode} lines, ${primaryLanguage.fileCount} files)`,
      );
    }

    if (
      context.dependencies.direct &&
      Object.keys(context.dependencies.direct).length > 0
    ) {
      lines.push(
        `📦 Dependencies: ${Object.keys(context.dependencies.direct).length} direct`,
      );
    }

    lines.push(
      `⚡ Generated in ${context.metadata.generationTime}ms using ${context.metadata.strategy} strategy`,
    );

    return lines.join("\n");
  }
}
