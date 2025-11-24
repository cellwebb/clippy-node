/**
 * 📎 Clippy Session Manager - Keeps Track of Our Conversations!
 *
 * This manages conversation sessions, context, and helps Clippy remember
 * what we've discussed and learned about your coding style and preferences.
 */

import { v4 as uuidv4 } from "uuid";
import {
  ClippySession,
  ClippyChatMessage,
  ClippyUserPreferences,
  ProjectContext,
} from "../types/clippy-chat";
import { UUID } from "../types/common";
import { ClippyContextBuilder } from "../context/clippy-context-builder";

export interface SessionCreateOptions {
  userPreferences?: ClippyUserPreferences;
  conversationStyle?: "concise" | "detailed" | "tutorial";
  clippyMood?: "helpful" | "enthusiastic" | "technical" | "concerned";
  projectContext?: ProjectContext;
}

export interface SessionStats {
  totalMessages: number;
  userMessages: number;
  assistantMessages: number;
  toolMessages: number;
  sessionDuration: number;
  toolsUsed: number;
  topTopics: Array<{ topic: string; count: number }>;
}

export class ClippySessionManager {
  private sessions: Map<UUID, ClippySession> = new Map();
  private contextBuilder: ClippyContextBuilder;

  constructor() {
    this.contextBuilder = new ClippyContextBuilder();
  }

  /**
   * 📎 Create a new Clippy conversation session
   */
  async createSession(
    options: SessionCreateOptions = {},
  ): Promise<ClippySession> {
    const sessionId = uuidv4() as UUID;
    const startTime = new Date().toISOString();

    // Build project context if requested
    let projectContext: ProjectContext | undefined;
    if (
      options.projectContext ||
      options.userPreferences?.useContext !== false
    ) {
      const contextResult = await this.contextBuilder.buildClippyContext();
      if (contextResult.success) {
        projectContext = contextResult.data!;
      }
    }

    const session: ClippySession = {
      id: sessionId,
      startTime,
      lastActivity: startTime,
      messages: [],
      projectContext,
      toolExecutions: [],
      preferences: {
        explanationLevel: "detailed",
        confirmationStyle: "detailed",
        useContext: true,
        ...options.userPreferences,
      },
      userPreferences: {
        explanationLevel: "detailed",
        confirmationStyle: "detailed",
        useContext: true,
        ...options.userPreferences,
      },
      learnedPatterns: [],
      conversationStyle: options.conversationStyle || "detailed",
      clippyMood: options.clippyMood || "enthusiastic",
    };

    this.sessions.set(sessionId, session);
    console.log(`📎 Created new Clippy session: ${sessionId}`);

    return session;
  }

  /**
   * 📎 Get an existing session by ID
   */
  async getSession(sessionId: UUID): Promise<ClippySession | null> {
    return this.sessions.get(sessionId) || null;
  }

  /**
   * 📎 Update session with new message
   */
  async addMessage(
    sessionId: UUID,
    message: Omit<ClippyChatMessage, "id" | "timestamp">,
  ): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    const fullMessage: ClippyChatMessage = {
      id: uuidv4() as UUID,
      timestamp: new Date().toISOString(),
      ...message,
    };

    session.messages.push(fullMessage);
    session.lastActivity = new Date().toISOString();

    // Analyze message for learning opportunities
    await this.analyzeMessageForLearning(session, fullMessage);

    // Keep only last 50 messages to manage memory
    if (session.messages.length > 50) {
      session.messages = session.messages.slice(-50);
    }
  }

  /**
   * 📎 Update session conversation style
   */
  async updateConversationStyle(sessionId: UUID, style: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.conversationStyle = style;
    }
  }

  /**
   * 📎 Update Clippy's mood for the session
   */
  async updateClippyMood(
    sessionId: UUID,
    mood: ClippySession["clippyMood"],
  ): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.clippyMood = mood;
    }
  }

  /**
   * 📎 Add a learned pattern to the session
   */
  async addLearnedPattern(
    sessionId: UUID,
    pattern: string,
    description: string,
    context: string,
  ): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    // Check if pattern already exists
    const existingIndex = session.learnedPatterns.findIndex(
      (p) => p.pattern === pattern,
    );

    const patternData = {
      id: uuidv4() as UUID,
      pattern,
      description,
      context,
      frequency: 1,
      lastUsed: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      // Update existing pattern
      session.learnedPatterns[existingIndex].frequency++;
      session.learnedPatterns[existingIndex].lastUsed =
        new Date().toISOString();
    } else {
      // Add new pattern
      session.learnedPatterns.push(patternData);
    }

    // Keep only last 20 learned patterns
    if (session.learnedPatterns.length > 20) {
      session.learnedPatterns = session.learnedPatterns
        .sort((a, b) => b.frequency - a.frequency)
        .slice(0, 20);
    }
  }

  /**
   * 📎 Get session statistics
   */
  async getSessionStats(sessionId: UUID): Promise<SessionStats> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    const userMessages = session.messages.filter(
      (m) => m.role === "user",
    ).length;
    const assistantMessages = session.messages.filter(
      (m) => m.role === "assistant",
    ).length;
    const toolMessages = session.messages.filter(
      (m) => m.role === "tool",
    ).length;

    const sessionDuration =
      new Date(session.lastActivity).getTime() -
      new Date(session.startTime).getTime();

    const topics = this.extractTopics(session.messages);
    const toolsUsed = session.toolExecutions.length;

    return {
      totalMessages: session.messages.length,
      userMessages,
      assistantMessages,
      toolMessages,
      sessionDuration,
      toolsUsed,
      topTopics: topics,
    };
  }

  /**
   * 📎 Clean up old sessions
   */
  async cleanupOldSessions(
    maxAge: number = 24 * 60 * 60 * 1000,
  ): Promise<void> {
    const now = new Date().getTime();
    const sessionsToRemove: UUID[] = [];

    for (const [id, session] of this.sessions) {
      const age = now - new Date(session.lastActivity).getTime();
      if (age > maxAge) {
        sessionsToRemove.push(id);
      }
    }

    for (const id of sessionsToRemove) {
      this.sessions.delete(id);
    }

    if (sessionsToRemove.length > 0) {
      console.log(
        `📎 Cleaned up ${sessionsToRemove.length} old Clippy sessions`,
      );
    }
  }

  /**
   * 📎 Get all active sessions
   */
  getActiveSessions(): ClippySession[] {
    return Array.from(this.sessions.values());
  }

  /**
   * 📎 Generate session summary
   */
  async getSessionSummary(sessionId: UUID): Promise<string> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return "📎 Session not found!";
    }

    const stats = await this.getSessionStats(sessionId);
    const duration = Math.round(stats.sessionDuration / (1000 * 60)); // minutes

    let summary = `📎 Session Summary:\n`;
    summary += `   Duration: ${duration} minutes\n`;
    summary += `   Messages: ${stats.totalMessages} (${stats.userMessages} from you, ${stats.assistantMessages} from me)\n`;
    summary += `   Tools used: ${stats.toolsUsed}\n`;
    summary += `   Clippy's mood: ${session.clippyMood}\n`;

    if (session.learnedPatterns.length > 0) {
      summary += `   Learned patterns: ${session.learnedPatterns.length}\n`;
      const topPattern = session.learnedPatterns.reduce((prev, current) =>
        prev.frequency > current.frequency ? prev : current,
      );
      summary += `     Most common: ${topPattern.pattern} (${topPattern.frequency} times)\n`;
    }

    return summary;
  }

  // 📎 Private Methods

  private async analyzeMessageForLearning(
    session: ClippySession,
    message: ClippyChatMessage,
  ): Promise<void> {
    if (message.role !== "user") return;

    const content = message.content.toLowerCase();

    // Look for common coding patterns
    const patterns = [
      {
        pattern: "generate component",
        description: "User likes generating React components",
      },
      { pattern: "fix bug", description: "User often asks for bug fixes" },
      { pattern: "refactor", description: "User frequently refactors code" },
      { pattern: "test", description: "User focuses on testing" },
      { pattern: "api", description: "User works with APIs frequently" },
      { pattern: "typescript", description: "User prefers TypeScript" },
      { pattern: "explain", description: "User wants explanations" },
      { pattern: "optimize", description: "User focuses on performance" },
    ];

    for (const { pattern, description } of patterns) {
      if (content.includes(pattern)) {
        await this.addLearnedPattern(
          session.id,
          pattern,
          description,
          message.content,
        );
      }
    }

    // Detect conversation style preferences
    if (
      content.includes("brief") ||
      content.includes("quick") ||
      content.includes("short")
    ) {
      session.userPreferences.explanationLevel = "concise";
      session.preferences.explanationLevel = "concise";
      session.conversationStyle = "concise";
    } else if (
      content.includes("detailed") ||
      content.includes("explain") ||
      content.includes("thorough")
    ) {
      session.userPreferences.explanationLevel = "detailed";
      session.preferences.explanationLevel = "detailed";
      session.conversationStyle = "detailed";
    }
  }

  private extractTopics(
    messages: ClippyChatMessage[],
  ): Array<{ topic: string; count: number }> {
    const topics = new Map<string, number>();

    for (const message of messages) {
      if (message.role === "user") {
        const content = message.content.toLowerCase();

        // Simple keyword extraction
        const keywords = [
          "component",
          "api",
          "database",
          "frontend",
          "backend",
          "test",
          "deploy",
          "bug",
          "feature",
          "refactor",
          "typescript",
          "javascript",
          "react",
          "node",
          "express",
        ];

        for (const keyword of keywords) {
          if (content.includes(keyword)) {
            const count = topics.get(keyword) || 0;
            topics.set(keyword, count + 1);
          }
        }
      }
    }

    return Array.from(topics.entries())
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }
}

export default ClippySessionManager;
