/**
 * Project context and file analysis types
 */

import { Result, JsonValue, Timestamp } from "./common";

/**
 * Basic file information for context analysis
 */
export interface FileInfo {
  /** File path relative to project root */
  path: string;
  /** Absolute file path */
  absolutePath: string;
  /** File extension */
  extension: string;
  /** File size in bytes */
  size: number;
  /** Last modified timestamp */
  lastModified: Timestamp;
  /** Whether this is a directory */
  isDirectory: boolean;
  /** Detected programming language */
  language?: string;
  /** File category (source, config, docs, test, etc.) */
  category: FileCategory;
  /** Additional metadata about the file */
  metadata?: Record<string, JsonValue>;
}

/**
 * File categories for organization and filtering
 */
export enum FileCategory {
  SOURCE = "source",
  CONFIG = "config",
  DOCUMENTATION = "documentation",
  TEST = "test",
  BUILD = "build",
  ASSETS = "assets",
  TEMPORARY = "temporary",
  UNKNOWN = "unknown",
}

/**
 * Project structure information
 */
export interface ProjectStructure {
  /** Root directory of the project */
  root: string;
  /** All files discovered in the project */
  files: FileInfo[];
  /** Directory structure as a tree */
  directoryTree: DirectoryNode;
  /** Project metadata from package files */
  metadata: ProjectMetadata;
  /** Project type and framework detection */
  type: ProjectType;
}

/**
 * Tree node representing a directory
 */
export interface DirectoryNode {
  /** Directory name */
  name: string;
  /** Absolute path */
  path: string;
  /** Child directories */
  children: DirectoryNode[];
  /** Files directly in this directory */
  files: FileInfo[];
  /** Directory level (0 = root) */
  level: number;
}

/**
 * Project metadata extracted from configuration files
 */
export interface ProjectMetadata {
  /** Project name from package.json or equivalent */
  name?: string;
  /** Project version */
  version?: string;
  /** Project description */
  description?: string;
  /** Author information */
  author?: string;
  /** Project license */
  license?: string;
  /** Repository URL */
  repository?: string;
  /** Project homepage */
  homepage?: string;
  /** Keywords/tags */
  keywords?: string[];
  /** Main entry file */
  main?: string;
  /** Build scripts */
  scripts?: Record<string, string>;
  /** Dependencies */
  dependencies?: Record<string, string>;
  /** Development dependencies */
  devDependencies?: Record<string, string>;
  /** Configuration files found */
  configFiles: string[];
}

/**
 * Detected project type/framework
 */
export interface ProjectType {
  /** Primary project type */
  type:
    | "nodejs"
    | "python"
    | "java"
    | "go"
    | "rust"
    | "web"
    | "mobile"
    | "desktop"
    | "unknown";
  /** Framework or libraries being used */
  frameworks: string[];
  /** Package managers detected */
  packageManagers: string[];
  /** Build tools detected */
  buildTools: string[];
  /** Testing frameworks detected */
  testFrameworks: string[];
  /** Configuration confidence score (0-1) */
  confidence: number;
}

/**
 * Language detection results
 */
export interface LanguageInfo {
  /** Programming language name */
  language: string;
  /** Number of files with this language */
  fileCount: number;
  /** Total lines of code in this language */
  linesOfCode: number;
  /** Language extensions found */
  extensions: string[];
  /** Configuration confidence */
  confidence: number;
  /** Framework usage with this language */
  frameworks: string[];
}

/**
 * Dependency analysis results
 */
export interface DependencyAnalysis {
  /** Direct dependencies from package files */
  direct: Record<string, DependencyInfo>;
  /** Transitive/indirect dependencies */
  transitive?: Record<string, DependencyInfo>;
  /** Development dependencies */
  dev?: Record<string, DependencyInfo>;
  /** Peer dependencies */
  peer?: Record<string, DependencyInfo>;
  /** Optional dependencies */
  optional?: Record<string, DependencyInfo>;
  /** Security vulnerabilities found */
  vulnerabilities: SecurityVulnerability[];
  /** Outdated dependencies */
  outdated: OutdatedDependency[];
}

/**
 * Individual dependency information
 */
export interface DependencyInfo {
  /** Dependency name */
  name: string;
  /** Current version */
  version: string;
  /** Latest version available */
  latest?: string;
  /** License information */
  license?: string;
  /** Homepage URL */
  homepage?: string;
  /** Repository URL */
  repository?: string;
  /** Description */
  description?: string;
  /** Keywords/tags */
  keywords?: string[];
  /** When this dependency was last updated */
  lastUpdated?: Timestamp;
}

/**
 * Security vulnerability information
 */
export interface SecurityVulnerability {
  /** Vulnerability identifier (CVE, GHSA, etc.) */
  id: string;
  /** Severity level */
  severity: "low" | "moderate" | "high" | "critical";
  /** Vulnerability title/summary */
  title: string;
  /** Detailed description */
  description: string;
  /** Package name */
  packageName: string;
  /** Affected versions */
  affectedVersions: string[];
  /** Patched versions */
  patchedVersions?: string[];
  /** References to more information */
  references: string[];
  /** When this was discovered */
  discoveredAt: Timestamp;
}

/**
 * Outdated dependency information
 */
export interface OutdatedDependency {
  /** Package name */
  packageName: string;
  /** Current version */
  current: string;
  /** Latest version */
  latest: string;
  /** Version wanted (as specified in package.json ranges) */
  wanted?: string;
  /** Latest version type (major, minor, patch) */
  type: "major" | "minor" | "patch";
}

/**
 * Comprehensive project context
 */
export interface ProjectContext {
  /** Basic project information */
  project: ProjectStructure;
  /** Languages used in the project */
  languages: LanguageInfo[];
  /** Dependency analysis */
  dependencies: DependencyAnalysis;
  /** Configuration files and their content */
  configurations: ConfigurationFile[];
  /** Code metrics and statistics */
  metrics: CodeMetrics;
  /** When this context was last updated */
  lastUpdated: Timestamp;
  /** Context generation metadata */
  metadata: {
    /** How long it took to generate this context */
    generationTime: number;
    /** Number of files analyzed */
    filesAnalyzed: number;
    /** Context strategy used */
    strategy: ContextStrategy;
  };
}

/**
 * Configuration file information
 */
export interface ConfigurationFile {
  /** File path */
  path: string;
  /** Configuration format (json, yaml, toml, etc.) */
  format: string;
  /** Parsed configuration content */
  content: Record<string, JsonValue>;
  /** Configuration type (package, ci/cd, linting, etc.) */
  type: ConfigurationType;
  /** Language/framework this config applies to */
  appliesTo?: string[];
}

/**
 * Configuration file types
 */
export enum ConfigurationType {
  PACKAGE = "package",
  BUILD = "build",
  LINTING = "linting",
  FORMATTING = "formatting",
  TESTING = "testing",
  CI_CD = "ci_cd",
  DEPLOYMENT = "deployment",
  EDITOR = "editor",
  VERSION_CONTROL = "version_control",
  DOCUMENTATION = "documentation",
  ENVIRONMENT = "environment",
  SECURITY = "security",
  OTHER = "other",
}

/**
 * Code metrics and statistics
 */
export interface CodeMetrics {
  /** Total lines of code in all languages */
  totalLinesOfCode: number;
  /** Total number of files */
  totalFiles: number;
  /** Files by category */
  filesByCategory: Record<FileCategory, number>;
  /** Average file size */
  averageFileSize: number;
  /** Largest file */
  largestFile: FileInfo;
  /** Most recently modified file */
  mostRecent: FileInfo;
  /** Test coverage percentage (if available) */
  testCoverage?: number;
  /** Code complexity metrics */
  complexity?: ComplexityMetrics;
}

/**
 * Code complexity metrics
 */
export interface ComplexityMetrics {
  /** Average cyclomatic complexity */
  averageComplexity: number;
  /** Maximum complexity found */
  maxComplexity: number;
  /** Number of complex files (>10 complexity) */
  complexFiles: number;
  /** Number of very complex files (>20 complexity) */
  veryComplexFiles: number;
}

/**
 * Context generation strategies
 */
export enum ContextStrategy {
  /** Quick scan - basic file enumeration only */
  QUICK = "quick",
  /** Standard scan - includes dependency analysis */
  STANDARD = "standard",
  /** Deep scan - includes code analysis and metrics */
  DEEP = "deep",
  /** Custom strategy defined by user */
  CUSTOM = "custom",
}

/**
 * Context generation options
 */
export interface ContextOptions {
  /** Generation strategy to use */
  strategy: ContextStrategy;
  /** Maximum number of files to analyze */
  maxFiles?: number;
  /** File patterns to include */
  include?: string[];
  /** File patterns to exclude */
  exclude?: string[];
  /** Whether to include file contents in context */
  includeContents?: boolean;
  /** Maximum file size for content analysis */
  maxFileSize?: number;
  /** Whether to analyze dependencies */
  analyzeDependencies?: boolean;
  /** Whether to calculate code metrics */
  calculateMetrics?: boolean;
  /** Custom context for the analysis */
  customContext?: Record<string, JsonValue>;
}
