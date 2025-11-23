/**
 * Utility functions for CLI operations
 */

export interface CliOptions {
  /**
   * Whether to process directories recursively
   */
  recursive?: boolean;
  
  /**
   * Output file path
   */
  output?: string;
  
  /**
   * Whether to force overwrite existing files
   */
  force?: boolean;
  
  /**
   * Output format
   */
  format?: string;
}

/**
 * Validate if a path exists and is accessible
 */
export async function validatePath(path: string): Promise<boolean> {
  try {
    // TODO: Implement actual file system validation
    return typeof path === 'string' && path.length > 0;
  } catch {
    return false;
  }
}

/**
 * Format error messages consistently
 */
export function formatError(message: string, error?: Error): string {
  if (error) {
    return `❌ ${message}: ${error.message}`;
  }
  return `❌ ${message}`;
}

/**
 * Format success messages consistently
 */
export function formatSuccess(message: string): string {
  return `✅ ${message}`;
}

/**
 * Format info messages consistently
 */
export function formatInfo(message: string): string {
  return `ℹ️  ${message}`;
}

/**
 * Parse comma-separated options
 */
export function parseCommaSeparated(value: string): string[] {
  return value.split(',').map(item => item.trim()).filter(Boolean);
}

/**
 * Ensure directory exists (create if needed)
 */
export async function ensureDirectory(dirPath: string): Promise<void> {
  // TODO: Implement directory creation logic
  console.log(`Ensuring directory exists: ${dirPath}`);
}