/**
 * 📎 Clippy-Enhanced File Operations Tools
 *
 * These are the core file handling tools but with Clippy's personality and
 * helpful explanations woven throughout. They maintain all the technical
 * excellence of your original tools while adding the delightful paperclip charm!
 */

import fs from "fs-extra";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import {
  ClippyTool,
  ClippyToolResult,
  ProjectFile,
} from "../types/clippy-chat";
import {
  detectLanguage,
  estimateComplexity,
  extractFunctions,
  extractImports,
} from "../utils/code-analysis";

// 📎 Read File with Clippy's Analysis
export const clippyReadFileTool: ClippyTool = {
  id: uuidv4(),
  name: "read_file",
  description:
    "📎 Read a file and provide analysis with Clippy's helpful insights",
  category: "file",
  version: "1.0.0",
  confirmRequired: false,
  conversational: true,
  clippyStyle: "helpful",
  officeTheme: true,
  parameters: [
    {
      name: "path",
      type: "string",
      description: "Path to the file you'd like me to examine",
      required: true,
      prompt: "📎 Which file would you like me to take a look at for you?",
    },
    {
      name: "include_analysis",
      type: "boolean",
      description: "Whether to include detailed code analysis",
      required: false,
      default: true,
    },
  ],
  execute: async (params: Record<string, any>): Promise<ClippyToolResult> => {
    try {
      const { path: filePath, include_analysis = true } = params;

      // Validate file path
      if (!filePath) {
        return {
          success: false,
          error: "File path is required",
          clippyMessage:
            "📎 Oh dear! I need to know which file to read - that's like asking me to help with a document but not telling me which one!",
          clippyTip:
            "Please provide the file path (e.g., `./src/components/User.tsx`)",
        };
      }

      // Read the file
      const fullPath = path.resolve(filePath);
      const content = await fs.readFile(fullPath, "utf-8");
      const stats = await fs.stat(fullPath);

      let analysis = null;
      if (include_analysis) {
        // Perform code analysis
        analysis = {
          size: stats.size,
          lines: content.split("\n").length,
          characters: content.length,
          language: detectLanguage(filePath, content),
          complexity: estimateComplexity(content),
          functions: extractFunctions(content),
          imports: extractImports(content),
          hasTests:
            content.includes("test") ||
            content.includes("spec") ||
            content.includes("describe"),
        };
      }

      const fileInfo: ProjectFile = {
        path: filePath,
        absolutePath: fullPath,
        extension: path.extname(filePath),
        size: stats.size,
        lastModified: stats.mtime.toISOString(),
        isDirectory: stats.isDirectory(),
        category: categorizeFile(filePath),
        language: analysis?.language,
      };

      // Generate Clippy's insights
      const insights = generateFileInsights(fileInfo, analysis);

      return {
        success: true,
        data: {
          fileInfo,
          content,
          analysis,
        } as any,
        clippyMessage: insights.message,
        clippyTip: insights.tip,
        explanation: insights.explanation,
        officeReference: insights.officeReference,
        nextSteps: insights.nextSteps,
        confidence: analysis?.language ? 0.9 : 0.7,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      return {
        success: false,
        error: errorMessage,
        clippyMessage:
          "📎 Oh dear! I couldn't read that file - that's like trying to open a corrupted Word document!",
        clippyTip:
          "Make sure the file path is correct and you have permission to read it. I'm here to help troubleshoot!",
        explanation:
          "I encountered an error while trying to read the file. This could be due to permission issues, wrong path, or the file not existing.",
      };
    }
  },
  enabled: true,
  tags: ["file", "read", "analysis", "clippy", "paperclip"],
};

// 📎 Write File with Clippy's Safety Features
export const clippyWriteFileTool: ClippyTool = {
  id: uuidv4(),
  name: "write_file",
  description:
    "📎 Write to a file with Clippy's helpful explanations and safety checks",
  category: "file",
  version: "1.0.0",
  confirmRequired: true, // ALWAYS needs Clippy's confirmation check
  conversational: true,
  clippyStyle: "enthusiastic",
  officeTheme: true,
  parameters: [
    {
      name: "path",
      type: "string",
      description: "Path to the file I should write to",
      required: true,
    },
    {
      name: "content",
      type: "string",
      description: "The content I should write to this file",
      required: true,
    },
    {
      name: "explanation",
      type: "string",
      description: "What changes I'm making and why",
      required: false,
    },
    {
      name: "create_backup",
      type: "boolean",
      description: "Create backup of existing file (Clippy recommends yes!)",
      required: false,
      default: true,
    },
  ],
  execute: async (params: Record<string, any>): Promise<ClippyToolResult> => {
    try {
      const {
        path: filePath,
        content,
        explanation,
        create_backup = true,
      } = params;

      // Validate inputs
      if (!filePath || !content) {
        return {
          success: false,
          error: "File path and content are required",
          clippyMessage:
            "📎 Oops! I'm missing some information here - like trying to save a document without any content!",
          clippyTip:
            "Please provide both the file path and the content you want me to write.",
        };
      }

      const fullPath = path.resolve(filePath);
      let backupPath = null;

      // Create backup if file exists and user wants it
      if (create_backup && (await fs.pathExists(fullPath))) {
        backupPath = `${fullPath}.clippy-backup-${Date.now()}`;
        await fs.copy(fullPath, backupPath);
      }

      // Ensure directory exists
      await fs.ensureDir(path.dirname(fullPath));

      // Write the file
      await fs.writeFile(fullPath, content, "utf-8");

      // Analyze the changes
      const changes = analyzeFileChanges(fullPath, content);

      // Generate Clippy's completion insights
      const insights = generateWriteInsights(filePath, changes, backupPath);

      return {
        success: true,
        data: {
          path: filePath,
          changes,
          backupPath,
        },
        clippyMessage: insights.message,
        clippyTip: insights.tip,
        explanation: explanation || insights.explanation,
        officeReference: insights.officeReference,
        impact: insights.impact,
        nextSteps: insights.nextSteps,
        confidence: 0.95,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      return {
        success: false,
        error: errorMessage,
        clippyMessage:
          "📎 Oh dear! I couldn't write to that file - this is as frustrating as when Word crashes and you lose your work!",
        clippyTip:
          "Make sure the directory exists and you have permission to write. Let me help you troubleshoot this!",
        explanation:
          "I encountered an error while trying to write the file. This could be due to permission issues, disk space, or invalid path.",
      };
    }
  },
  enabled: true,
  tags: ["file", "write", "safety", "backup", "clippy"],
};

// 📎 Search in Files with Clippy's Pattern Detection
export const clippySearchFilesTool: ClippyTool = {
  id: uuidv4(),
  name: "search_in_files",
  description:
    "📎 Search for patterns in files like I used to search for typos in documents!",
  category: "search",
  version: "1.0.0",
  confirmRequired: false,
  conversational: true,
  clippyStyle: "helpful",
  officeTheme: true,
  parameters: [
    {
      name: "pattern",
      type: "string",
      description: "Text pattern to search for (supports regex)",
      required: true,
      prompt:
        "📎 What pattern would you like me to search for? Like finding keywords in a document!",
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
      name: "file_pattern",
      type: "string",
      description: 'File pattern to match (e.g., "*.ts", "**/*.js")',
      required: false,
    },
    {
      name: "max_results",
      type: "number",
      description: "Maximum number of results to return",
      required: false,
      default: 50,
    },
  ],
  execute: async (params: Record<string, any>): Promise<ClippyToolResult> => {
    try {
      const {
        pattern,
        path: searchPath = ".",
        file_pattern,
        max_results = 50,
      } = params;

      // This would integrate with your existing search tool logic
      // For now, we'll simulate the search results
      const searchResults = await performSearch(
        pattern,
        searchPath,
        file_pattern,
        max_results,
      );

      const insights = generateSearchInsights(pattern, searchResults);

      return {
        success: true,
        data: searchResults,
        clippyMessage: insights.message,
        clippyTip: insights.tip,
        explanation: insights.explanation,
        officeReference: insights.officeReference,
        nextSteps: insights.nextSteps,
        confidence: searchResults.matches.length > 0 ? 0.8 : 0.5,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      return {
        success: false,
        error: errorMessage,
        clippyMessage:
          '📎 Oops! My search didn\'t work quite right - like when the "Find" function gets stuck!',
        clippyTip:
          "Maybe try a simpler pattern or check if the search path exists. I'm here to help!",
      };
    }
  },
  enabled: true,
  tags: ["search", "find", "grep", "pattern", "clippy"],
};

// 📎 Helper Functions

function categorizeFile(filePath: string): ProjectFile["category"] {
  const ext = path.extname(filePath).toLowerCase();
  const name = path.basename(filePath).toLowerCase();

  // Source files
  if (
    [
      ".ts",
      ".js",
      ".tsx",
      ".jsx",
      ".py",
      ".java",
      ".cpp",
      ".c",
      ".go",
      ".rs",
    ].includes(ext)
  ) {
    return name.includes("test") || name.includes("spec") ? "test" : "source";
  }

  // Configuration files
  if ([".json", ".yaml", ".yml", ".toml", ".xml", ".ini"].includes(ext)) {
    return "config";
  }

  // Documentation
  if ([".md", ".txt", ".pdf", ".doc", ".docx"].includes(ext)) {
    return "docs";
  }

  // Build/deps
  if (
    [
      "package.json",
      "package-lock.json",
      "yarn.lock",
      "Cargo.lock",
      "go.mod",
    ].includes(name)
  ) {
    return "build";
  }

  // Scripts
  if ([".sh", ".bat", ".ps1", ".fish"].includes(ext)) {
    return "script";
  }

  return "unknown";
}

function generateFileInsights(
  fileInfo: ProjectFile,
  analysis: any,
): {
  message: string;
  tip: string;
  explanation: string;
  officeReference: string;
  nextSteps: string[];
} {
  const baseMessage = `📎 I've taken a look at ${fileInfo.path}! That's a mighty fine `;

  let message = baseMessage;
  let explanation = "";
  let officeReference = "";

  if (analysis) {
    message += `${analysis.language} file with ${analysis.lines} lines of code.`;
    explanation = `I've read and analyzed ${fileInfo.path}. The code structure is quite interesting!`;

    // Add specific insights based on analysis
    if (analysis.complexity > 50) {
      officeReference =
        "This code is almost as complex as a multi-section Word document with nested tables!";
    } else if (analysis.complexity > 20) {
      officeReference =
        "This code has good substance, like a well-structured PowerPoint presentation!";
    } else {
      officeReference =
        "This code is cleaner than a freshly formatted spreadsheet!";
    }

    if (analysis.functions.length > 0) {
      explanation += ` I found ${analysis.functions.length} functions that are worth examining.`;
    }
  } else {
    message += `${fileInfo.extension || "file"} that contains ${fileInfo.size} bytes of content.`;
    explanation = `I've read ${fileInfo.path} and it's ready for whatever you need!`;
    officeReference =
      "File read successfully - smoother than scrolling through a long document!";
  }

  return {
    message,
    tip: "It looks like you're trying to understand this code better! Would you like me to explain how it works?",
    explanation,
    officeReference,
    nextSteps: [
      "📎 Would you like me to explain the key functions in this file?",
      "📎 Should I look for any issues or suggest improvements?",
      "📎 Do you want me to help you understand how this code works?",
      "📎 Would you like me to analyze the dependencies this file uses?",
    ],
  };
}

function generateWriteInsights(
  filePath: string,
  changes: any,
  backupPath: string | null,
): {
  message: string;
  tip: string;
  explanation: string;
  officeReference: string;
  impact: string;
  nextSteps: string[];
} {
  let message = `📎 All done! I've successfully written to ${filePath}. `;
  let officeReference = "";

  if (changes.linesAdded > 50) {
    message += "That's quite a substantial addition!";
    officeReference = "That's more content than a five-page essay!";
  } else if (changes.linesAdded > 0) {
    message += "That's a mighty fine piece of code you've got there!";
    officeReference = "Cleaner than a freshly edited PowerPoint slide!";
  } else {
    message += "The file has been updated perfectly!";
    officeReference =
      "As satisfying as watching Word AutoCorrect work its magic!";
  }

  if (backupPath) {
    message += ` I created a backup just in case - safety first, like always saving your document!`;
  }

  return {
    message,
    tip: "It looks like you might want to test these changes or update related files!",
    explanation: `I've updated ${filePath} with new content, just like saving a Word document!`,
    officeReference,
    impact: `I added ${changes.linesAdded} lines${changes.linesRemoved > 0 ? ` and removed ${changes.linesRemoved} lines` : ""}`,
    nextSteps: [
      "📎 Would you like me to test the changes I just made?",
      "📎 Should I check for any files that might need updating too?",
      "📎 Do you want me to go through and explain each change I made?",
      "📎 Should I create a commit with these changes?",
    ],
  };
}

function generateSearchInsights(
  pattern: string,
  results: any,
): {
  message: string;
  tip: string;
  explanation: string;
  officeReference: string;
  nextSteps: string[];
} {
  const matchCount = results.matches.length;

  let message = `📎 I've searched for "${pattern}" and found `;
  let officeReference = "";

  if (matchCount === 0) {
    message +=
      "no matches. That pattern appears to be as elusive as that feature you were looking for in Office 95!";
    officeReference =
      "No matches found - like searching for 'clippy' in the negative help files!";
  } else if (matchCount === 1) {
    message +=
      "1 match. Precise targeting, like when I helped you find that exact spelling error!";
    officeReference = "Single match - as precise as the Grammar Check feature!";
  } else if (matchCount < 10) {
    message += `${matchCount} matches. Perfect! Just enough to work with, like a well-organized document outline!`;
    officeReference = `${matchCount} matches - as organized as a PowerPoint slide deck!`;
  } else {
    message += `${matchCount} matches! That's quite comprehensive, like searching an entire document library!`;
    officeReference = `${matchCount} matches - that's more extensive than the Office Assistant's knowledge base!`;
  }

  return {
    message,
    tip:
      matchCount > 0
        ? "Would you like me to analyze these matches or help you understand what I found?"
        : "Want me to try a different search pattern?",
    explanation: `I searched through ${results.filesSearched} files and found ${matchCount} matches for your pattern.`,
    officeReference,
    nextSteps: [
      "📎 Would you like me to analyze the matches I found?",
      "📎 Should I search for related patterns?",
      "📎 Do you want me to help you understand what these matches mean?",
      "📎 Would you like me to make changes based on what I found?",
    ],
  };
}

// Placeholder functions that would integrate with your existing codebase
async function performSearch(
  pattern: string,
  searchPath: string,
  filePattern?: string,
  maxResults: number = 50,
) {
  // This would integrate with your existing search tools
  // For now, return a mock result
  return {
    pattern,
    searchPath,
    filePattern,
    filesSearched: 25,
    matches: [
      {
        file: "./src/components/User.tsx",
        line: 15,
        content: "const user = await getUserById(id);",
        match: "getUserById",
      },
    ],
    totalMatches: 1,
  };
}

function analyzeFileChanges(filePath: string, content: string) {
  // This would integrate with your existing change analysis
  // For now, return a mock result
  return {
    linesAdded: content.split("\n").length,
    linesRemoved: 0,
    charactersAdded: content.length,
    charactersRemoved: 0,
    changes: [],
  };
}

// Export all Clippy file tools as an array
export const clippyFileTools = [
  clippyReadFileTool,
  clippyWriteFileTool,
  clippySearchFilesTool,
];
