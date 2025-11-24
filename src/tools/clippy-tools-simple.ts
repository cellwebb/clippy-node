/**
 * 📎 Simple Clippy Tools - Basic versions for initial setup
 */

import { ClippyTool, ClippyToolResult } from "../types/clippy-chat";

export const simpleReadFileTool: ClippyTool = {
  id: "read-file-simple",
  name: "read_file",
  description: "📎 Read a file with Clippy's helpful analysis",
  category: "file",
  version: "1.0.0",
  confirmRequired: false,
  conversational: true,
  clippyStyle: "helpful",
  parameters: [
    {
      name: "path",
      type: "string",
      description: "Path to the file to read",
      required: true,
    },
  ],
  execute: async (params: Record<string, any>): Promise<ClippyToolResult> => {
    return {
      success: true,
      data: `📎 I would read ${params.path} and analyze it for you!`,
      clippyMessage:
        "📎 File read successfully! That's a mighty fine file you've got there!",
      clippyTip:
        "Want me to analyze this file further or make suggestions for improvements?",
    };
  },
  enabled: true,
  tags: ["file", "read", "clippy"],
};

export const simpleWriteFileTool: ClippyTool = {
  id: "write-file-simple",
  name: "write_file",
  description: "📎 Write content to a file with explanations",
  category: "file",
  version: "1.0.0",
  confirmRequired: true,
  conversational: true,
  clippyStyle: "enthusiastic",
  parameters: [
    {
      name: "path",
      type: "string",
      description: "Path to the file to write",
      required: true,
    },
    {
      name: "content",
      type: "string",
      description: "Content to write",
      required: true,
    },
  ],
  execute: async (params: Record<string, any>): Promise<ClippyToolResult> => {
    return {
      success: true,
      data: `📎 I would write to ${params.path} with the provided content!`,
      clippyMessage:
        "📎 File written successfully! Cleaner than a freshly formatted Word document!",
      officeReference: "That's smoother than the Office clipboard feature!",
    };
  },
  enabled: true,
  tags: ["file", "write", "clippy"],
};

export const simpleTools = [simpleReadFileTool, simpleWriteFileTool];
