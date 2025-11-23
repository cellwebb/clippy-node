/**
 * Type definitions for CLI operations
 */

export interface BaseCommandOptions {
  /**
   * Process directories recursively
   */
  recursive?: boolean;
  
  /**
   * Output file or directory path
   */
  output?: string;
  
  /**
   * Force overwrite existing files
   */
  force?: boolean;
}

export interface GenerateOptions extends BaseCommandOptions {
  /**
   * Template name to use
   */
  template?: string;
  
  /**
   * Output file path
   */
  file?: string;
}

export interface RefactorOptions extends BaseCommandOptions {
  /**
   * Automatically fix issues
   */
  fix?: boolean;
  
  /**
   * Show what would be changed without making changes
   */
  dryRun?: boolean;
  
  /**
   * Comma-separated list of refactoring rules
   */
  rules?: string;
}

export interface AnalyzeOptions extends BaseCommandOptions {
  /**
   * Output format (json, yaml, table)
   */
  format?: 'json' | 'yaml' | 'table';
  
  /**
   * Include detailed code metrics
   */
  metrics?: boolean;
  
  /**
   * Minimum severity level
   */
  severity?: 'low' | 'medium' | 'high' | 'critical';
  
  /**
   * Comma-separated list of analysis rules
   */
  rules?: string;
}

export interface DocsOptions extends BaseCommandOptions {
  /**
   * Input directory or file
   */
  input?: string;
  
  /**
   * Output format (markdown, html, pdf)
   */
  format?: 'markdown' | 'html' | 'pdf';
  
  /**
   * Start local documentation server
   */
  serve?: boolean;
  
  /**
   * Server port
   */
  port?: string;
  
  /**
   * Watch for changes and rebuild
   */
  watch?: boolean;
  
  /**
   * Documentation theme
   */
  theme?: string;
}

export interface AnalysisResult {
  /**
   * File path analyzed
   */
  file: string;
  
  /**
   * Issues found
   */
  issues: Issue[];
  
  /**
   * Code metrics
   */
  metrics?: CodeMetrics;
  
  /**
   * Analysis timestamp
   */
  timestamp: string;
}

export interface Issue {
  /**
   * Issue severity
   */
  severity: 'low' | 'medium' | 'high' | 'critical';
  
  /**
   * Issue type/category
   */
  type: string;
  
  /**
   * Issue description
   */
  message: string;
  
  /**
   * Line number where issue occurs
   */
  line?: number;
  
  /**
   * Column number where issue occurs
   */
  column?: number;
  
  /**
   * Suggested fix
   */
  fix?: string;
}

export interface CodeMetrics {
  /**
   * Cyclomatic complexity
   */
  complexity: number;
  
  /**
   * Lines of code
   */
  loc: number;
  
  /**
   * Number of functions
   */
  functions: number;
  
  /**
   * Maintainability index
   */
  maintainability: number;
  
  /**
   * Test coverage percentage
   */
  coverage?: number;
}