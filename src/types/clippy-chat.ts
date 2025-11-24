/**
 * 📎 Clippy-Enhanced Chat Types
 *
 * Extended type definitions for Clippy's personality-driven chat interface.
 * These build on your existing solid foundation while adding paperclip charm!
 */

import { UUID, Timestamp, Result, JsonValue } from "./common";

// 📎 Common type exports
export type { UUID, Timestamp, JsonValue, Result } from "./common";

// 📎 Enhanced Configuration for Clippy
// 📎 Enhanced Configuration for Clippy - Professional Microsoft Edition
export interface ClippyConfig {
  _provider: "openai" | "anthropic" | "local" | "custom";
  model: string;
  apiKey: string;
  baseUrl?: string;
  maxTokens?: number;
  temperature?: number;

  // Clippy personality settings
  enthusiasmLevel: "subtle" | "enthusiastic" | "full-paperclip" | "maximum";
  nostalgiaLevel: "modern" | "classic" | "enhanced" | "vaporwave";
  punFrequency: "rare" | "occasional" | "paperclip-master";
  useAnimations: boolean;
  conversationStyle: "concise" | "detailed" | "tutorial";
  toolConfirmation: "always" | "destructive" | "auto";
  contextStrategy: "minimal" | "relevant" | "comprehensive";

  // 🏛️ Professional Microsoft Edition Settings
  professionalMode?:
    | "casual"
    | "structured"
    | "enterprise"
    | "microsoft-official";
  technicalDepth?: "basic" | "detailed" | "comprehensive";
  formality?: "friendly" | "professional" | "enterprise";
  includeContext?: boolean;
  proactiveGuidance?: boolean;
  showProgressDetail?: boolean;
  errorRecoveryLevel?: "basic" | "helpful" | "comprehensive";

  // 🌅 Vaporwave Edition Settings
  useVaporwave?: boolean;
}

// 📎 Clippy-style Tool Interface
export interface ClippyTool {
  id: UUID;
  name: string;
  description: string;
  category: "file" | "analysis" | "search" | "git" | "build" | "utility";
  version: string;
  parameters: ClippyToolParameter[];
  execute: (params: Record<string, JsonValue>) => Promise<ClippyToolResult>;
  enabled: boolean;
  tags: string[];

  // Clippy-specific enhancements
  confirmRequired: boolean;
  conversational: boolean;
  clippyStyle: "enthusiastic" | "helpful" | "technical";
  officeTheme?: boolean;
}

export interface ClippyToolParameter {
  name: string;
  type: "string" | "number" | "boolean" | "array" | "object";
  description: string;
  required: boolean;
  default?: JsonValue;
  // Clippy-specific
  prompt?: string; // How Clippy should ask for this parameter
  validation?: {
    minimum?: number;
    maximum?: number;
    minLength?: number;
    maxLength?: number;
    enum?: JsonValue[];
    pattern?: string;
  };
}

// 📎 Enhanced Tool Result with Clippy's Personality
export interface ClippyToolResult {
  success: boolean;
  data?: JsonValue;
  error?: string;

  // Clippy's characteristic responses
  clippyMessage?: string; // Primary personality response
  clippyTip?: string; // "It looks like you might want to..."
  explanation?: string; // Technical explanation of what was done
  officeReference?: string; // Nostalgic Office comparison
  impact?: string; // How this affects the project
  nextSteps?: string[]; // Suggested follow-up actions

  // Execution metadata
  executionTime?: number;
  confidence?: number;
}

// 📎 Clippy-Enhanced Session Management
export interface ClippySession {
  id: UUID;
  startTime: Timestamp;
  lastActivity: Timestamp;
  messages: ClippyChatMessage[];
  projectContext?: ProjectContext;
  toolExecutions: ClippyToolExecution[];

  // Clippy-specific session data
  preferences: ClippyUserPreferences;
  userPreferences: ClippyUserPreferences;
  learnedPatterns: UserLearnedPattern[];
  conversationStyle: string;
  clippyMood: "helpful" | "enthusiastic" | "technical" | "concerned";

  // Project information for context
  projectInfo?: {
    type?: string;
    languages?: string[];
    frameworks?: string[];
  };
}

export interface ClippyUserPreferences {
  preferredLanguage?: string;
  codeStyle?: "functional" | "object-oriented" | "procedural";
  explanationLevel: "concise" | "detailed" | "tutorial";
  confirmationStyle: "quick" | "detailed";
  favoriteOfficeReferences?: "word" | "excel" | "powerpoint" | "all";
  useContext?: boolean;
}

export interface UserLearnedPattern {
  id: UUID;
  pattern: string;
  description: string;
  frequency: number;
  lastUsed: Timestamp;
  context: string;
}

// 📎 Enhanced Message Types
export interface ClippyChatMessage {
  id: UUID;
  timestamp: Timestamp;
  role: "user" | "assistant" | "tool" | "system";
  content: string;

  // Clippy-specific message properties
  clippyStyle?:
    | "enthusiastic"
    | "helpful"
    | "technical"
    | "humorous"
    | "concerned";
  officeReference?: string;
  paperclipAnimation?: string;
  toolCalls?: ClippyToolCall[];
  suggestions?: string[];
}

export interface ClippyToolCall {
  id: UUID;
  name: string;
  arguments: Record<string, JsonValue>;
  timestamp: Timestamp;
  description: string;
  clippyExplanation?: string;
}

export interface ClippyToolExecution {
  id: UUID;
  toolCall: ClippyToolCall;
  result: ClippyToolResult;
  startTime: Timestamp;
  endTime: Timestamp;
  status: "pending" | "executing" | "completed" | "failed" | "cancelled";
  userConfirmed: boolean;
}

// 📎 Project Context (enhanced with Clippy insights)
export interface ProjectContext {
  id: UUID;
  project: {
    name: string;
    root: string;
    type: {
      type: string;
      frameworks: string[];
    };
    files: ProjectFile[];
    metadata: {
      name?: string;
      description?: string;
    };
  };
  languages: LanguageInfo[];
  dependencies: any;
  configurations: any[];
  metrics: CodeMetrics;

  // Clippy-specific context
  lastUpdated: Timestamp;
  clippyInsights: ClippyProjectInsight[];
  difficulty: "simple" | "moderate" | "complex" | "expert";
  recommendationLevel: "beginner" | "intermediate" | "advanced";
}

export interface ClippyProjectInsight {
  id: UUID;
  type: "complexity" | "structure" | "patterns" | "best-practices";
  message: string;
  severity: "info" | "suggestion" | "warning";
  clippyComment?: string;
}

// 📎 Chat Interface Options
export interface ClippyChatOptions {
  sessionId?: UUID;
  enthusiasmLevel?: "subtle" | "enthusiastic" | "full-paperclip";
  nostalgiaLevel?: "modern" | "classic" | "enhanced";
  showAnimations?: boolean;
  conversationStyle?: "concise" | "detailed" | "tutorial";
  startWithWelcome?: boolean;
  useContext?: boolean;
}

// 📎 Streaming Response with Clippy Enhancements
export interface ClippyStreamingCallbacks {
  onToken?: (token: string) => void;
  onClippyMessage?: (
    message: string,
    style: "enthusiastic" | "helpful" | "technical" | "humorous" | "concerned",
  ) => void;
  onOfficeReference?: (reference: string) => void;
  onPaperclipAnimation?: (animation: string) => void;
  onToolStart?: (toolName: string, explanation: string) => void;
  onToolProgress?: (message: string) => void;
  onToolComplete?: (result: ClippyToolResult) => void;
  onClippyThinking?: (thinking: string) => void;
  onClippyCompleted?: (response: string) => void;
}

// 📎 Quick Command Types
export interface ClippyQuickCommand {
  type: "generate" | "fix" | "refactor" | "analyze" | "docs";
  target?: string;
  options?: Record<string, any>;
  description: string;
}

export interface ClippyQuickCommandResult {
  success: boolean;
  response: string;
  clippyMessage: string;
  suggestions?: string[];
  needsChat?: boolean; // Should transition to full chat
}

// 📎 Existing Types (re-export for compatibility)
export interface ProjectFile {
  path: string;
  absolutePath: string;
  extension: string;
  size: number;
  lastModified: string;
  isDirectory: boolean;
  category:
    | "source"
    | "test"
    | "config"
    | "docs"
    | "build"
    | "script"
    | "unknown";
  language?: string;
}

export interface LanguageInfo {
  language: string;
  fileCount: number;
  linesOfCode: number;
  extensions: string[];
  confidence: number;
  frameworks: string[];
}

export interface CodeMetrics {
  totalLinesOfCode: number;
  totalFiles: number;
  filesByCategory: Record<string, number>;
  averageFileSize: number;
  largestFile: ProjectFile;
  mostRecent: ProjectFile;
}

// 📎 Clippy UI Settings
export interface ClippyUISettings {
  theme: "classic" | "modern" | "nostalgic";
  showPaperclipIcon: boolean;
  animationSpeed: "slow" | "normal" | "fast";
  colorScheme: {
    primary: string;
    accent: string;
    highlight: string;
    paper: string;
    text: string;
  };
}
