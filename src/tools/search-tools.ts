/**
 * Search Tools - Pattern matching and file searching capabilities
 */

import fs from "fs-extra";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { glob } from "glob";
import { Tool, Result } from "../types";

// Local tool categories since we don't have the enum in our types
const TOOL_CATEGORY = {
  UTILITY: "utility",
  FILE_SYSTEM: "file-system",
} as const;

/**
 * Search for text patterns in files
 */
export const searchInFilesTool: Tool = {
  id: uuidv4(),
  name: "search_in_files",
  description:
    "Search for a text pattern in files using grep-like functionality",
  category: TOOL_CATEGORY.UTILITY,
  version: "1.0.0",
  parameters: [
    {
      name: "pattern",
      type: "string",
      description: "Text pattern to search for (supports regex)",
      required: true,
    },
    {
      name: "path",
      type: "string",
      description:
        "Directory or file to search in (default: current directory)",
      required: false,
      default: ".",
    },
    {
      name: "filePattern",
      type: "string",
      description:
        'File pattern to match (e.g., "*.ts", "**/*.js") (default: "*")',
      required: false,
      default: "*",
    },
    {
      name: "caseSensitive",
      type: "boolean",
      description: "Case sensitive search (default: false)",
      required: false,
      default: false,
    },
    {
      name: "maxResults",
      type: "number",
      description: "Maximum number of results to return (default: 100)",
      required: false,
      default: 100,
      validation: {
        minimum: 1,
        maximum: 1000,
      },
    },
  ],
  execute: async (params: Record<string, any>): Promise<Result<any[]>> => {
    try {
      const {
        pattern,
        path: searchPath = ".",
        filePattern = "*",
        caseSensitive = false,
        maxResults = 100,
      } = params;

      // Resolve the search path
      const resolvedPath = path.resolve(searchPath);

      // Check if path exists
      if (!(await fs.pathExists(resolvedPath))) {
        return {
          success: false,
          error: new Error(`Path not found: ${resolvedPath}`),
        };
      }

      // Find matching files
      const files = await glob(filePattern, {
        cwd: resolvedPath,
        absolute: true,
        ignore: ["**/node_modules/**", "**/dist/**", "**/.git/**"],
      });

      const results: any[] = [];
      const regex = new RegExp(pattern, caseSensitive ? "g" : "gi");

      for (const filePath of files) {
        if (results.length >= maxResults) break;

        try {
          // Skip binary files and directories
          const stats = await fs.stat(filePath);
          if (!stats.isFile()) continue;

          const content = await fs.readFile(filePath, "utf-8");
          const lines = content.split("\n");

          let hasMatch = false;
          const matches: any[] = [];

          for (
            let i = 0;
            i < lines.length && results.length < maxResults;
            i++
          ) {
            const line = lines[i];
            const matches_in_line = [...line.matchAll(regex)];

            if (matches_in_line.length > 0) {
              hasMatch = true;
              for (const match of matches_in_line) {
                matches.push({
                  lineNumber: i + 1,
                  lineText: line.trim(),
                  match: match[0],
                  startIndex: match.index,
                  endIndex: match.index + match[0].length,
                });
              }
            }
          }

          if (hasMatch) {
            results.push({
              file: filePath,
              relativePath: path.relative(resolvedPath, filePath),
              matches,
            });
          }
        } catch (error) {
          // Skip files that can't be read
          continue;
        }
      }

      return {
        success: true,
        data: results,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  },
  enabled: true,
  tags: ["search", "grep", "find", "pattern"],
  timeout: 30000,
};

/**
 * Find files by pattern
 */
export const findFilesTool: Tool = {
  id: uuidv4(),
  name: "find_files",
  description: "Find files matching a glob pattern",
  category: TOOL_CATEGORY.UTILITY,
  version: "1.0.0",
  parameters: [
    {
      name: "pattern",
      type: "string",
      description:
        'Glob pattern to match files (e.g., "*.ts", "**/*.js", "src/**/*.tsx")',
      required: true,
    },
    {
      name: "path",
      type: "string",
      description: "Directory to search in (default: current directory)",
      required: false,
      default: ".",
    },
    {
      name: "exclude",
      type: "array",
      description: 'Patterns to exclude (e.g., ["node_modules/**", "dist/**"])',
      required: false,
    },
    {
      name: "maxResults",
      type: "number",
      description: "Maximum number of results to return (default: 500)",
      required: false,
      default: 500,
      validation: {
        minimum: 1,
        maximum: 2000,
      },
    },
  ],
  execute: async (params: Record<string, any>): Promise<Result<any[]>> => {
    try {
      const {
        pattern,
        path: searchPath = ".",
        exclude,
        maxResults = 500,
      } = params;

      // Resolve the search path
      const resolvedPath = path.resolve(searchPath);

      // Check if path exists
      if (!(await fs.pathExists(resolvedPath))) {
        return {
          success: false,
          error: new Error(`Path not found: ${resolvedPath}`),
        };
      }

      // Set up default exclusions
      const defaultExclusions = [
        "**/node_modules/**",
        "**/dist/**",
        "**/.git/**",
        "**/.DS_Store",
      ];
      const ignorePatterns = [...defaultExclusions, ...(exclude || [])];

      // Find matching files
      const allFiles = await glob(pattern, {
        cwd: resolvedPath,
        absolute: true,
        ignore: ignorePatterns,
      });

      // Limit results if specified
      const files = allFiles.slice(0, maxResults);

      // Get file info for each file
      const results: any[] = [];
      for (const filePath of files) {
        try {
          const stats = await fs.stat(filePath);
          results.push({
            file: filePath,
            relativePath: path.relative(resolvedPath, filePath),
            size: stats.size,
            modified: stats.mtime.toISOString(),
            isDirectory: stats.isDirectory(),
          });
        } catch (error) {
          // Skip files that can't be accessed
          continue;
        }
      }

      return {
        success: true,
        data: results,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  },
  enabled: true,
  tags: ["find", "files", "glob", "pattern"],
  timeout: 20000,
};

/**
 * Get file info (metadata)
 */
export const getFileInfoTool: Tool = {
  id: uuidv4(),
  name: "get_file_info",
  description: "Get detailed information about a file or directory",
  category: TOOL_CATEGORY.UTILITY,
  version: "1.0.0",
  parameters: [
    {
      name: "path",
      type: "string",
      description: "Path to the file or directory",
      required: true,
    },
  ],
  execute: async (params: Record<string, any>): Promise<Result<any>> => {
    try {
      const { path: filePath } = params;

      // Resolve the path
      const resolvedPath = path.resolve(filePath);

      // Check if path exists
      if (!(await fs.pathExists(resolvedPath))) {
        return {
          success: false,
          error: new Error(`Path not found: ${resolvedPath}`),
        };
      }

      // Get file stats
      const stats = await fs.stat(resolvedPath);

      const info = {
        path: resolvedPath,
        name: path.basename(resolvedPath),
        directory: path.dirname(resolvedPath),
        extension: path.extname(resolvedPath),
        size: stats.size,
        created: stats.birthtime.toISOString(),
        modified: stats.mtime.toISOString(),
        accessed: stats.atime.toISOString(),
        isFile: stats.isFile(),
        isDirectory: stats.isDirectory(),
        isSymlink: stats.isSymbolicLink(),
        permissions: {
          readable: stats.mode & parseInt("400", 8),
          writable: stats.mode & parseInt("200", 8),
          executable: stats.mode & parseInt("100", 8),
        },
      };

      // If it's a directory, count files and subdirectories
      if (stats.isDirectory()) {
        try {
          const items = await fs.readdir(resolvedPath);
          const subStats = await Promise.all(
            items.map((item) => fs.stat(path.join(resolvedPath, item))),
          );
          info["fileCount"] = subStats.filter((s) => s.isFile()).length;
          info["directoryCount"] = subStats.filter((s) =>
            s.isDirectory(),
          ).length;
        } catch (error) {
          // Couldn't read directory contents
          info["fileCount"] = -1;
          info["directoryCount"] = -1;
        }
      }

      // If it's a text file, try to detect language and count lines
      if (stats.isFile()) {
        try {
          const content = await fs.readFile(resolvedPath, "utf-8");
          info["lineCount"] = content.split("\n").length;
          info["characterCount"] = content.length;
          info["isTextFile"] = true;

          // Simple language detection based on extension
          const ext = path.extname(resolvedPath).toLowerCase();
          const languageMap: Record<string, string> = {
            ".js": "javascript",
            ".ts": "typescript",
            ".tsx": "typescript-react",
            ".jsx": "javascript-react",
            ".py": "python",
            ".java": "java",
            ".cpp": "cpp",
            ".c": "c",
            ".cs": "csharp",
            ".go": "go",
            ".rs": "rust",
            ".php": "php",
            ".rb": "ruby",
            ".swift": "swift",
            ".kt": "kotlin",
            ".scala": "scala",
            ".html": "html",
            ".css": "css",
            ".scss": "scss",
            ".sass": "sass",
            ".less": "less",
            ".json": "json",
            ".xml": "xml",
            ".yaml": "yaml",
            ".yml": "yaml",
            ".md": "markdown",
            ".sql": "sql",
            ".sh": "shell",
            ".bash": "shell",
            ".zsh": "shell",
          };

          info["detectedLanguage"] = languageMap[ext] || "unknown";
        } catch (error) {
          // Not a text file or couldn't read
          info["isTextFile"] = false;
          info["detectedLanguage"] = "binary";
        }
      }

      return {
        success: true,
        data: info,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  },
  enabled: true,
  tags: ["info", "metadata", "stats", "file"],
  timeout: 5000,
};

// Export all search tools as an array for easy registration
export const searchTools = [searchInFilesTool, findFilesTool, getFileInfoTool];
