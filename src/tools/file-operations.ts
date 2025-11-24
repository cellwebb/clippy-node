/**
 * File System Tools - Basic file operations that AI can call
 */

import fs from "fs-extra";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { Tool, Result } from "../types";

// Local tool categories
const TOOL_CATEGORY = {
  FILE_SYSTEM: "file-system",
} as const;

/**
 * Read file contents
 */
export const readFileTool: Tool = {
  id: uuidv4(),
  name: "read_file",
  description: "Read the contents of a file from the file system",
  category: TOOL_CATEGORY.FILE_SYSTEM,
  version: "1.0.0",
  parameters: [
    {
      name: "path",
      type: "string",
      description: "Path to the file to read (relative or absolute)",
      required: true,
    },
    {
      name: "encoding",
      type: "string",
      description: "File encoding (default: utf-8)",
      required: false,
      default: "utf-8",
    },
  ],
  execute: async (params: Record<string, any>): Promise<Result<string>> => {
    try {
      const { path: filePath, encoding = "utf-8" } = params;

      // Resolve the path
      const resolvedPath = path.resolve(filePath);

      // Check if file exists
      if (!(await fs.pathExists(resolvedPath))) {
        return {
          success: false,
          error: new Error(`File not found: ${resolvedPath}`),
        };
      }

      // Check if it's actually a file
      const stats = await fs.stat(resolvedPath);
      if (!stats.isFile()) {
        return {
          success: false,
          error: new Error(`Path is not a file: ${resolvedPath}`),
        };
      }

      // Read the file
      const content = await fs.readFile(
        resolvedPath,
        encoding as string as BufferEncoding,
      );

      return {
        success: true,
        data: content,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  },
  enabled: true,
  tags: ["read", "file", "fs", "content"],
  timeout: 10000,
};

/**
 * Write content to a file
 */
export const writeFileTool: Tool = {
  id: uuidv4(),
  name: "write_file",
  description: "Write content to a file (creates directory if needed)",
  category: TOOL_CATEGORY.FILE_SYSTEM,
  version: "1.0.0",
  parameters: [
    {
      name: "path",
      type: "string",
      description: "Path to the file to write (relative or absolute)",
      required: true,
    },
    {
      name: "content",
      type: "string",
      description: "Content to write to the file",
      required: true,
    },
    {
      name: "encoding",
      type: "string",
      description: "File encoding (default: utf-8)",
      required: false,
      default: "utf-8",
    },
    {
      name: "createDirs",
      type: "boolean",
      description:
        "Create parent directories if they don't exist (default: true)",
      required: false,
      default: true,
    },
  ],
  execute: async (params: Record<string, any>): Promise<Result<string>> => {
    try {
      const {
        path: filePath,
        content,
        encoding = "utf-8",
        createDirs = true,
      } = params;

      // Resolve the path
      const resolvedPath = path.resolve(filePath);

      // Create directories if needed
      if (createDirs) {
        const dir = path.dirname(resolvedPath);
        await fs.ensureDir(dir);
      }

      // Write the file
      await fs.writeFile(resolvedPath, content, encoding);

      return {
        success: true,
        data: `Successfully wrote to ${resolvedPath}`,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  },
  enabled: true,
  tags: ["write", "file", "fs", "create"],
  timeout: 10000,
};

/**
 * List files in a directory
 */
export const listFilesTool: Tool = {
  id: uuidv4(),
  name: "list_files",
  description: "List files and directories in a given path",
  category: TOOL_CATEGORY.FILE_SYSTEM,
  version: "1.0.0",
  parameters: [
    {
      name: "path",
      type: "string",
      description: "Path to the directory to list (default: current directory)",
      required: false,
      default: ".",
    },
    {
      name: "recursive",
      type: "boolean",
      description: "List files recursively (default: false)",
      required: false,
      default: false,
    },
    {
      name: "includeHidden",
      type: "boolean",
      description: "Include hidden files (default: false)",
      required: false,
      default: false,
    },
  ],
  execute: async (params: Record<string, any>): Promise<Result<any[]>> => {
    const result: any[] = [];
    try {
      const {
        path: dirPath = ".",
        recursive = false,
        includeHidden = false,
      } = params;

      // Resolve the path
      const resolvedPath = path.resolve(dirPath);

      // Check if directory exists
      if (!(await fs.pathExists(resolvedPath))) {
        return {
          success: false,
          error: new Error(`Directory not found: ${resolvedPath}`),
        };
      }

      // Check if it's actually a directory
      const stats = await fs.stat(resolvedPath);
      if (!stats.isDirectory()) {
        return {
          success: false,
          error: new Error(`Path is not a directory: ${resolvedPath}`),
        };
      }

      // List files
      const items = await fs.readdir(resolvedPath);

      for (const item of items) {
        // Skip hidden files unless requested
        if (!includeHidden && item.startsWith(".")) {
          continue;
        }

        const itemPath = path.join(resolvedPath, item);
        const itemStats = await fs.stat(itemPath);

        const fileInfo = {
          name: item,
          path: itemPath,
          isDirectory: itemStats.isDirectory(),
          isFile: itemStats.isFile(),
          size: itemStats.size,
          modified: itemStats.mtime.toISOString(),
        };

        result.push(fileInfo);
      }

      return {
        success: true,
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  },
  enabled: true,
  tags: ["list", "directory", "files", "ls"],
  timeout: 15000,
};

/**
 * Delete a file or directory
 */
export const deleteFileTool: Tool = {
  id: uuidv4(),
  name: "delete_file",
  description: "Delete a file or directory (use with caution!)",
  category: TOOL_CATEGORY.FILE_SYSTEM,
  version: "1.0.0",
  parameters: [
    {
      name: "path",
      type: "string",
      description: "Path to the file or directory to delete",
      required: true,
    },
    {
      name: "recursive",
      type: "boolean",
      description: "Delete directories recursively (default: false)",
      required: false,
      default: false,
    },
  ],
  execute: async (params: Record<string, any>): Promise<Result<string>> => {
    try {
      const { path: filePath, recursive = false } = params;

      // Resolve the path
      const resolvedPath = path.resolve(filePath);

      // Check if path exists
      if (!(await fs.pathExists(resolvedPath))) {
        return {
          success: false,
          error: new Error(`Path not found: ${resolvedPath}`),
        };
      }

      // Get stats to determine what we're deleting
      const stats = await fs.stat(resolvedPath);

      if (stats.isDirectory()) {
        if (recursive) {
          await fs.remove(resolvedPath);
        } else {
          // Try to remove empty directory
          try {
            await fs.rmdir(resolvedPath);
          } catch (error) {
            return {
              success: false,
              error: new Error(
                `Directory is not empty. Use recursive=true to delete with contents.`,
              ),
            };
          }
        }
      } else {
        await fs.unlink(resolvedPath);
      }

      return {
        success: true,
        data: `Successfully deleted ${resolvedPath}`,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  },
  enabled: true,
  tags: ["delete", "remove", "rm", "file"],
  timeout: 10000,
};

/**
 * Create directory
 */
export const createDirectoryTool: Tool = {
  id: uuidv4(),
  name: "create_directory",
  description: "Create a directory (and parent directories if needed)",
  category: TOOL_CATEGORY.FILE_SYSTEM,
  version: "1.0.0",
  parameters: [
    {
      name: "path",
      type: "string",
      description: "Path to the directory to create",
      required: true,
    },
  ],
  execute: async (params: Record<string, any>): Promise<Result<string>> => {
    try {
      const { path: dirPath } = params;

      // Resolve the path
      const resolvedPath = path.resolve(dirPath);

      // Create directory
      await fs.ensureDir(resolvedPath);

      return {
        success: true,
        data: `Successfully created directory: ${resolvedPath}`,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  },
  enabled: true,
  tags: ["create", "directory", "mkdir", "folder"],
  timeout: 5000,
};

// Export all file tools as an array for easy registration
export const fileTools = [
  readFileTool,
  writeFileTool,
  listFilesTool,
  deleteFileTool,
  createDirectoryTool,
];
