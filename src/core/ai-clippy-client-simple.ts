/**
 * 📎 Enhanced Clippy Chat Client with Real OpenAI Integration!
 */

import { ClippyConfig, ClippySession } from "../types/clippy-chat";
import { ClippyPersonality } from "./ai/clippy-personality";
import { ClippyOpenAIClient, OpenAIStreamCallbacks } from "./ai/openai-client";

export interface ClippyStreamingCallbacks {
  onToken?: (token: string) => void;
  onClippyMessage?: (
    message: string,
    style: "enthusiastic" | "helpful" | "technical" | "humorous" | "concerned",
  ) => void;
  onComplete?: (fullMessage: string) => void;
  onError?: (error: Error) => void;
}

export class ClippyChatClient {
  private config: ClippyConfig;
  private personality: ClippyPersonality;
  private openaiClient: ClippyOpenAIClient | null;

  constructor(config: ClippyConfig, personality: ClippyPersonality) {
    this.config = config;
    this.personality = personality;

    // Try to initialize OpenAI client
    try {
      console.log("📎 Initializing OpenAI client...");
      this.openaiClient = new ClippyOpenAIClient(config, personality);
      console.log("✅ OpenAI client initialized successfully!");
    } catch (error) {
      console.log(
        "📎 Warning: OpenAI initialization failed:",
        error instanceof Error ? error.message : String(error),
      );
      console.log("📎 Falling back to demonstration mode");
      this.openaiClient = null;
    }
  }

  /**
   * 📎 Chat with Clippy - Now with real AI! 🎉
   */
  async chatWithClippy(
    message: string,
    session: ClippySession,
    callbacks: ClippyStreamingCallbacks = {},
  ): Promise<string> {
    console.log(`\n📎 Processing message: "${message}"`);

    // If we have OpenAI, use the real deal!
    if (this.openaiClient) {
      console.log("🤖 Using OpenAI API...");
      try {
        const projectContext = this.buildProjectContext(session);
        console.log("📋 Generated project context");
        const response = await this.openaiClient.generateResponse(
          message,
          projectContext,
          callbacks,
        );
        console.log("✅ OpenAI response received");
        return response;
      } catch (error) {
        console.log(
          "❌ OpenAI error:",
          error instanceof Error ? error.message : String(error),
        );
        if (callbacks.onError) {
          callbacks.onError(error as Error);
        }
        // Fall back to simple response if OpenAI fails
        return this.getFallbackResponse(message);
      }
    }

    // Fallback mode for when OpenAI isn't available
    console.log("📎 Using demonstration mode (OpenAI not available)");
    return this.getFallbackResponse(message, callbacks);
  }

  /**
   * 📎 Quick generation for commands
   */
  async quickGenerate(
    type: string,
    name?: string,
    context?: string,
  ): Promise<string> {
    if (this.openaiClient) {
      return await this.openaiClient.quickGenerate(type, name, context);
    }

    return this.getFallbackGenerate(type, name);
  }

  /**
   * 📎 Analyze code
   */
  async analyzeCode(code: string, language?: string): Promise<string> {
    if (this.openaiClient) {
      return await this.openaiClient.analyzeCode(code, language);
    }

    return this.getFallbackAnalysis(code, language);
  }

  /**
   * 📎 Build project context from session
   */
  private buildProjectContext(session: ClippySession): string {
    const context = [];

    if (session.preferences) {
      context.push(`User preferences: ${JSON.stringify(session.preferences)}`);
    }

    if (session.projectInfo) {
      context.push(`Project type: ${session.projectInfo.type || "unknown"}`);
      context.push(
        `Languages: ${session.projectInfo.languages?.join(", ") || "unknown"}`,
      );
    }

    return context.join("\n");
  }

  /**
   * 📎 Fallback responses when AI isn't available
   */
  private getFallbackResponse(
    message: string,
    callbacks: ClippyStreamingCallbacks = {},
  ): string {
    const responses = [
      `📎 I'd love to help you with: "${message}". Let me analyze what you need and suggest the best approach!`,
      `👀📎 That's an interesting request about "${message}"! I'm positively riveted and ready to assist you!`,
      `📎 Oh fiddlesticks! I'm all bent out of shape to help with "${message}"! Let me think about the best way forward...`,
      `📎 That's a mighty fine question about "${message}"! Would you like me to help you break it down into smaller steps?`,
    ];

    const response = responses[Math.floor(Math.random() * responses.length)];

    if (callbacks.onClippyMessage) {
      callbacks.onClippyMessage(response, "helpful");
    }

    return response;
  }

  private getFallbackGenerate(type: string, name?: string): string {
    const namePart = name ? ` "${name}"` : "";
    return `📎 I'd love to generate a ${type}${namePart} for you! Here's a basic template to get started:

// Generated ${type}${namePart}
// Add your specific implementation here

console.log('📎 Your ${type}${namePart} is ready!');

Note: For more sophisticated generation, please set your OPENAI_API_KEY environment variable!`;
  }

  private getFallbackAnalysis(code: string, language?: string): string {
    return `📎 I can see you have a ${language || "code"} file to analyze! Here are some quick thoughts:

👀📎 I've looked at your code and it appears to be:
- Written in ${language || "an unknown language"}
- Ready for review and improvement
- A good candidate for refactoring with proper error handling

For detailed analysis with AI-powered insights, please set your OPENAI_API_KEY environment variable!

Your code looks like it has potential - keep up the great work!`;
  }

  /**
   * 📎 Check if OpenAI is available
   */
  isOpenAIAvailable(): boolean {
    return this.openaiClient !== null;
  }
}

export default ClippyChatClient;
