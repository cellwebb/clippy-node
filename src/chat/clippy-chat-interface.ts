/**
 * 📎 Clippy Chat Interface - The Main Chat Experience!
 *
 * This is the heart of Clippy's conversational interface. It handles:
 * - Rich chat interactions with Clippy's personality
 * - Tool orchestration with confirmation and explanations
 * - Session management and context tracking
 * - Beautiful terminal UI with nostalgic Office styling
 */

import chalk from "chalk";
import inquirer from "inquirer";
import readline from "readline";
import { ClippyPersonality } from "../core/ai/clippy-personality";
import { ClippyChatClient } from "../core/ai-clippy-client-simple";
import { ClippyToolOrchestrator } from "../tools/clippy-tool-orchestrator";
import { ClippySessionManager } from "./clippy-session-manager";
import { ClippyUIRenderer } from "./ui/clippy-ui-renderer";
import { ClippyVaporwaveUI } from "./ui/clippy-vaporwave-ui";
import BorderedChatUI from "./ui/bordered-chat-ui";
import {
  ClippyConfig,
  ClippySession,
  ClippyChatOptions,
  ClippyToolCall,
  ClippyToolResult,
  ClippyStreamingCallbacks,
} from "../types/clippy-chat";

export class ClippyChatInterface {
  private personality: ClippyPersonality;
  private apiClient: ClippyChatClient;
  private toolOrchestrator: ClippyToolOrchestrator;
  private sessionManager: ClippySessionManager;
  private ui: ClippyUIRenderer;
  private vaporwaveUI: ClippyVaporwaveUI;
  private chatUI: BorderedChatUI;
  private useVaporwave: boolean;
  private config: ClippyConfig;

  constructor(config: ClippyConfig, options: ClippyChatOptions = {}) {
    this.config = config;
    this.personality = new ClippyPersonality(config);
    this.apiClient = new ClippyChatClient(config, this.personality);
    this.toolOrchestrator = new ClippyToolOrchestrator();
    this.sessionManager = new ClippySessionManager();
    this.ui = new ClippyUIRenderer(this.personality);
    this.vaporwaveUI = new ClippyVaporwaveUI(this.personality);
    this.chatUI = new BorderedChatUI(this.personality);
    this.useVaporwave = config.useVaporwave !== false; // Enable vaporwave by default!
  }

  /**
   * 📎 Create a session (for quick commands)
   */
  async createSession(options: ClippyChatOptions = {}): Promise<ClippySession> {
    return await this.createOrResumeSession(options);
  }

  /**
   * 📎 Process a single message (legacy method for compatibility)
   */
  async processMessage(message: string, session: ClippySession): Promise<void> {
    // Forward to the new chat-focused message processor
    return this.processChattyMessage(message, session);
  }

  /**
   * 📎 Start Clippy's Chat Session - Now with Clean Chat Interface!
   */
  async startClippySession(options: ClippyChatOptions = {}): Promise<void> {
    try {
      // Always use the new chat-focused UI - much cleaner!
      this.chatUI.showWelcome();

      // Brief status if vaporwave is enabled
      if (this.useVaporwave) {
        this.chatUI.displaySystemInfo(
          "🌅 Vaporwave mode engaged - retro-fut assistance ready!",
        );
      }

      // Create or resume session with better error handling
      let session: ClippySession;
      try {
        session = await this.createOrResumeSession(options);
      } catch (sessionError) {
        this.chatUI.displayError(
          `Failed to create session: ${sessionError instanceof Error ? sessionError.message : String(sessionError)}`,
        );
        process.exit(1);
      }

      // Show project context if available
      if (options.useContext !== false) {
        await this.displayChattyProjectContext(session);
      }

      // Start the main chat loop
      await this.startChattyChatLoop(session);
    } catch (error) {
      this.chatUI.displaySystemInfo(
        `Error starting chat: ${error instanceof Error ? error.message : String(error)}`,
      );
      process.exit(1);
    }
  }

  /**
   * 📎 Process a single message in the chat (NEW VERSION)
   */
  async processChattyMessage(
    message: string,
    session: ClippySession,
  ): Promise<void> {
    try {
      // Handle special commands
      if (this.handleChattyCommands(message, session)) {
        return;
      }

      // Display user message
      this.chatUI.displayUserMessage(message);

      // Add user message to session
      await this.sessionManager.addMessage(session.id, {
        role: "user",
        content: message,
        clippyStyle: "helpful",
      });

      // Start thinking animation
      this.chatUI.showThinking();

      let fullResponse = "";

      // Get Clippy's response with streaming
      const response = await this.apiClient.chatWithClippy(message, session, {
        onToken: (token) => {
          if (fullResponse === "") {
            // First token - start AI response
            this.chatUI.startAssistantResponse();
          }
          this.chatUI.streamAssistantToken(token);
          fullResponse += token;
        },
        onComplete: (fullMsg) => {
          if (fullMsg && fullResponse === "") {
            // If we got a complete message but no tokens
            this.chatUI.startAssistantResponse();
            this.chatUI.streamAssistantToken(fullMsg);
          }
          this.chatUI.endAssistantResponse();
          fullResponse = fullMsg || fullResponse;
        },
      });

      // Ensure we have a response
      if (!fullResponse) {
        fullResponse = response;
        if (fullResponse) {
          this.chatUI.startAssistantResponse();
          this.chatUI.streamAssistantToken(fullResponse);
          this.chatUI.endAssistantResponse();
        }
      }

      // Add assistant response to session
      if (fullResponse) {
        await this.sessionManager.addMessage(session.id, {
          role: "assistant",
          content: fullResponse,
          clippyStyle: "enthusiastic",
        });
      }
    } catch (error) {
      this.chatUI.stopThinking();

      const errorMessage = `I encountered an error: ${error instanceof Error ? error.message : String(error)}`;
      this.chatUI.startAssistantResponse();
      this.chatUI.streamAssistantToken(errorMessage);
      this.chatUI.endAssistantResponse();

      await this.sessionManager.addMessage(session.id, {
        role: "assistant",
        content: errorMessage,
        clippyStyle: "helpful",
      });
    }
  }

  // 📎 Private Methods

  private async createOrResumeSession(
    options: ClippyChatOptions,
  ): Promise<ClippySession> {
    try {
      if (options.sessionId) {
        const existingSession = await this.sessionManager.getSession(
          options.sessionId,
        );
        if (existingSession) {
          this.ui.displayClippyMessage(
            "📎 Welcome back! I have remembered our conversation.",
            "enthusiastic",
          );
          return existingSession;
        }
      }

      // Create new session with error handling
      console.log("📎 Creating new session...");
      const newSession = await this.sessionManager.createSession({
        userPreferences: {
          explanationLevel: options.conversationStyle || ("detailed" as any),
          confirmationStyle: "detailed",
          useContext: true,
        },
        clippyMood: "enthusiastic",
        conversationStyle: options.conversationStyle || "detailed",
      });

      console.log("📎 Session created successfully");
      return newSession;
    } catch (error) {
      console.error("📎 Error in createOrResumeSession:", error);
      throw error;
    }
  }

  private async showWelcomeMessage(options: ClippyChatOptions): Promise<void> {
    // Use professional greeting based on configuration
    const greeting = this.personality.getProfessionalGreeting();
    this.ui.displayClippyMessage(greeting, "official");

    // Display professional command guide
    this.ui.displayProfessionalHeader(
      "Professional Guidance",
      "Available commands and interactions",
    );

    const commandGuide = [
      { command: "help", description: "Display comprehensive help system" },
      {
        command: "status",
        description: "Show professional mode and configuration",
      },
      {
        command: "tools",
        description: "List available coding tools and capabilities",
      },
      {
        command: "context",
        description: "View current project analysis and insights",
      },
      {
        command: "professional",
        description: "Toggle between professional modes",
      },
    ];

    console.log(chalk.hex("#4682B4")("  📚 Professional Commands:"));
    commandGuide.forEach((item) => {
      console.log(
        chalk.hex("#2C3E50")(
          `    ${item.command.padEnd(12)} - ${item.description}`,
        ),
      );
    });

    console.log("");
    console.log(chalk.hex("#4682B4")("  🎯 Current Configuration:"));
    console.log(
      chalk.hex("#2C3E50")(
        `    Professional Mode: ${this.personality.getProfessionalMode()}`,
      ),
    );
    console.log(
      chalk.hex("#2C3E50")(
        `    Technical Depth: ${this.personality.getTechnicalDepth()}`,
      ),
    );
    console.log(
      chalk.hex("#2C3E50")(
        `    Formality Level: ${this.personality.getFormalityLevel()}`,
      ),
    );
    console.log(
      chalk.hex("#2C3E50")(
        `    Proactive Guidance: ${this.personality.hasProactiveGuidance() ? "Enabled" : "Disabled"}`,
      ),
    );

    console.log("");
    console.log(
      chalk.gray("   📎 I am ready to provide Microsoft-quality assistance!"),
    );
    console.log("");
  }

  private async displayClippyProjectContext(
    session: ClippySession,
  ): Promise<void> {
    if (session.projectContext) {
      const context = session.projectContext;
      const primaryLang = context.languages[0];

      this.ui.displayClippyMessage(
        `📎 I can see this is a ${context.project.type.type} project` +
          (primaryLang ? ` primarily using ${primaryLang.language}` : "") +
          ` with ${context.metrics.totalFiles} files!`,
        "helpful",
      );

      if (context.clippyInsights.length > 0) {
        console.log(chalk.gray("\n   📋 Clippy is Project Insights:"));
        context.clippyInsights.slice(0, 3).forEach((insight) => {
          console.log(chalk.gray(`   • ${insight.message}`));
          if (insight.clippyComment) {
            console.log(chalk.gray(`     ${insight.clippyComment}`));
          }
        });
      }

      console.log("");
    }
  }

  private async startChatLoop(session: ClippySession): Promise<void> {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: this.useVaporwave
        ? this.vaporwaveUI.getVaporwavePrompt()
        : this.ui.getPrompt(),
      tabSize: 2,
      historySize: 100,
      removeHistoryDuplicates: true,
    });

    console.log("");
    rl.prompt();

    rl.on("line", async (input) => {
      // Clear any partial line
      process.stdout.write("\r");

      const trimmedInput = input.trim();

      if (this.shouldExit(trimmedInput)) {
        await this.handleExit(session);
        rl.close();
        return;
      }

      if (trimmedInput === "") {
        console.log("");
        rl.prompt();
        return;
      }

      try {
        // Process the message
        await this.processMessage(trimmedInput, session);
      } catch (error) {
        console.log(
          "\n❌ Error processing message:",
          error instanceof Error ? error.message : String(error),
        );
        console.log('Please try again or type "exit" to quit.\n');
      }

      // Ensure we are on a new line and show prompt
      console.log("");
      rl.prompt();
    });

    rl.on("close", () => {
      console.log("");
      this.ui.displayClippyMessage(
        "📎 Goodbye! It was wonderful helping you with your coding today!",
        "enthusiastic",
      );
      console.log("\n📎 Clippy session ended - come back anytime!\n");
      process.exit(0);
    });

    // Handle Ctrl+C gracefully
    rl.on("SIGINT", () => {
      console.log(
        '\n\n📎 Use "exit" to quit gracefully, or press Ctrl+C again to force quit.',
      );
    });
  }

  /**
   * 📎 Handle commands in chat-focused format
   */
  private handleChattyCommands(
    message: string,
    session: ClippySession,
  ): boolean {
    const lowerMessage = message.toLowerCase();

    switch (lowerMessage) {
      case "help":
        this.chatUI.displayHelp();
        return true;

      case "tools":
        this.displayChattyTools();
        return true;

      case "context":
        this.displayChattyProjectContext(session);
        return true;

      case "status":
        this.chatUI.displayStatus(this.config);
        return true;

      case "clear":
        this.chatUI.clear();
        return true;

      case "professional": {
        this.toggleChattyProfessionalMode(session);
        return true;
      }

      default:
        return false;
    }
  }

  private showHelp(): void {
    this.ui.displayProfessionalHeader(
      "Clippy AI Professional Help System",
      "Comprehensive assistance guide",
    );

    console.log(chalk.hex("#4682B4")("  📚 Professional Commands:"));
    const commands = [
      { cmd: "help", desc: "Display this comprehensive help system" },
      {
        cmd: "status",
        desc: "Show detailed professional configuration and status",
      },
      {
        cmd: "tools",
        desc: "List all available coding tools and capabilities",
      },
      { cmd: "context", desc: "View current project analysis and insights" },
      {
        cmd: "professional",
        desc: "Toggle or configure professional assistance modes",
      },
      { cmd: "clear", desc: "Clear the screen and reset display" },
      { cmd: "exit", desc: "End the professional chat session gracefully" },
    ];

    commands.forEach((item) => {
      console.log(
        chalk.hex("#2C3E50")(`    ${item.cmd.padEnd(12)} - ${item.desc}`),
      );
    });

    console.log("");
    console.log(chalk.hex("#4682B4")("  🎯 Professional Capabilities:"));
    const capabilities = [
      "📖 Comprehensive code analysis and architectural review",
      "🔧 Advanced refactoring with best practice recommendations",
      "🐛 Professional debugging and error resolution",
      "📝 Automated documentation generation with Microsoft standards",
      "🎨 Component creation with enterprise-grade patterns",
      "🔒 Security analysis and vulnerability assessment",
      "⚡ Performance optimization and profiling guidance",
      "🏗️ Project structure analysis and improvement recommendations",
    ];

    capabilities.forEach((capability) => {
      console.log(chalk.hex("#2C3E50")(`    ${capability}`));
    });

    console.log("");
    console.log(chalk.hex("#4682B4")("  🏛️ Quality Standards:"));
    console.log(
      chalk.hex("#2C3E50")("    • Microsoft enterprise-level reliability"),
    );
    console.log(
      chalk.hex("#2C3E50")("    • Comprehensive Security and privacy focus"),
    );
    console.log(
      chalk.hex("#2C3E50")("    • Accessibility-aware code suggestions"),
    );
    console.log(
      chalk.hex("#2C3E50")("    • International best practices compliance"),
    );
    console.log("");

    console.log(
      chalk.gray(
        "  📎 I am ready to provide Microsoft-quality assistance for any coding task!",
      ),
    );
    console.log("");
  }

  private async showAvailableTools(): Promise<void> {
    const tools = await this.toolOrchestrator.listAvailableTools();

    console.log(chalk.cyan("\n🛠️  Clippy is Available Tools:"));
    console.log(
      chalk.white(`  I have ${tools.length} tools ready to help you!`),
    );

    const categories = [
      "file",
      "analysis",
      "search",
      "git",
      "build",
      "utility",
    ];
    categories.forEach((category) => {
      const categoryTools = tools.filter((t) => t.category === category);
      if (categoryTools.length > 0) {
        console.log(
          chalk.gray(
            `\n  📂 ${category.charAt(0).toUpperCase() + category.slice(1)} Tools (${categoryTools.length}):`,
          ),
        );
        categoryTools.forEach((tool) => {
          const icon = tool.confirmRequired ? "🔒" : "📎";
          console.log(
            chalk.gray(`    ${icon} ${tool.name} - ${tool.description}`),
          );
        });
      }
    });

    console.log(
      chalk.gray("\n📋 Tools with 🔒 require confirmation before execution"),
    );
    console.log("");
  }

  private displayContextInfo(session: ClippySession): void {
    if (session.projectContext) {
      const context = session.projectContext;
      console.log(chalk.cyan("\n📂 Current Project Context:"));
      console.log(
        chalk.white(`  Project: ${context.project.metadata.name || "Unknown"}`),
      );
      console.log(chalk.white(`  Type: ${context.project.type.type}`));
      console.log(chalk.white(`  Files: ${context.metrics.totalFiles} total`));

      if (context.languages.length > 0) {
        const primary = context.languages[0];
        console.log(
          chalk.white(
            `  Language: ${primary.language} (${primary.linesOfCode} lines, ${primary.fileCount} files)`,
          ),
        );
      }

      console.log(
        chalk.gray(`  💡 Ask me to "analyze the project" for deeper insights!`),
      );
    } else {
      console.log(chalk.cyan("\n📂 Project Context:"));
      console.log(
        chalk.gray(
          ' No project context loaded yet. Try asking me to "analyze the project"!',
        ),
      );
    }
    console.log("");
  }

  private showClippyStatus(): void {
    this.ui.displayProfessionalHeader(
      "Clippy AI Professional Status",
      "Microsoft-quality assistance configuration",
    );

    const professionalStatus = {
      "Professional Mode": this.personality.getProfessionalMode(),
      "Technical Depth": this.personality.getTechnicalDepth(),
      "Formality Level": this.personality.getFormalityLevel(),
      "Proactive Guidance": this.personality.hasProactiveGuidance()
        ? "Enabled"
        : "Disabled",
      "Detailed Progress": this.personality.shouldShowProgressDetail()
        ? "Enabled"
        : "Disabled",
      "Enthusiasm Level": this.config.enthusiasmLevel,
      "Nostalgia Level": this.config.nostalgiaLevel,
      Animations: this.config.useAnimations ? "Enabled" : "Disabled",
      "Error Recovery": this.config.errorRecoveryLevel || "comprehensive",
    };

    this.ui.displayProfessionalStatusReport(professionalStatus);

    // Add Microsoft-quality message
    console.log(chalk.hex("#4682B4")("  🏛️ Microsoft Quality Standards:"));
    console.log(chalk.hex("#2C3E50")("    ✓ Enterprise-grade reliability"));
    console.log(chalk.hex("#2C3E50")("    ✓ Professional security practices"));
    console.log(chalk.hex("#2C3E50")("    ✓ Comprehensive error handling"));
    console.log(chalk.hex("#2C3E50")("    ✓ Accessibility-aware responses"));
    console.log("");
  }

  private toggleProfessionalMode(session: ClippySession): void {
    const modes: Array<
      "casual" | "structured" | "enterprise" | "microsoft-official"
    > = ["casual", "structured", "enterprise", "microsoft-official"];
    const currentMode = this.personality.getProfessionalMode();
    const currentIndex = modes.indexOf(currentMode as any);
    const nextMode = modes[(currentIndex + 1) % modes.length];

    // Update the personality configuration
    (this.personality as any).professional.professionalMode = nextMode;

    const modeDescriptions = {
      casual:
        "📎 Casual Professional Mode - Friendly expert assistance with Clippy is charm!",
      structured:
        "📎 Structured Mode - Organized, professional guidance with clear steps!",
      enterprise:
        "📎 Enterprise Mode - Corporate-grade assistance with comprehensive analysis!",
      "microsoft-official":
        "📎 Microsoft Official Mode - Premium Microsoft-quality assistance excellence!",
    };

    if (this.useVaporwave) {
      this.vaporwaveUI.displayVaporwaveMessage(
        modeDescriptions[nextMode],
        "enthusiastic",
      );
    } else {
      this.ui.displayClippyMessage(modeDescriptions[nextMode], "official");
    }

    // Show updated status
    console.log("");
    console.log(chalk.hex("#4682B4")("  🔄 Professional Mode Updated:"));
    console.log(chalk.hex("#2C3E50")(`    Current Mode: ${nextMode}`));
    console.log(
      chalk.hex("#2C3E50")(
        `    Formality: ${nextMode === "enterprise" ? "Enterprise" : nextMode === "microsoft-official" ? "Premium" : "Professional"}`,
      ),
    );
    console.log(
      chalk.hex("#2C3E50")(
        `    Office References: ${nextMode === "microsoft-official" ? "Subtle" : nextMode === "enterprise" ? "Minimal" : "Balanced"}`,
      ),
    );
    console.log("");
  }

  private toggleClippyMood(session: ClippySession): void {
    const moods: Array<"helpful" | "enthusiastic" | "technical" | "concerned"> =
      ["helpful", "enthusiastic", "technical", "concerned"];
    const currentIndex = moods.indexOf(session.clippyMood);
    const nextMood = moods[(currentIndex + 1) % moods.length];
    session.clippyMood = nextMood;

    const moodMessages = {
      helpful: "📎 I am in helpful mode - focused on clear explanations!",
      enthusiastic:
        "📎 I am feeling enthusiastic - ready for exciting coding adventures!",
      technical:
        "📎 Technical mode activated - let us dive deep into the code!",
      concerned:
        "📎 I am being careful - double-checking everything for safety!",
    };

    if (this.useVaporwave) {
      this.vaporwaveUI.displayVaporwaveMessage(
        moodMessages[nextMood],
        nextMood,
      );
    } else {
      this.ui.displayClippyMessage(moodMessages[nextMood], nextMood);
    }
  }

  private shouldExit(message: string): boolean {
    return ["exit", "quit", "bye", "goodbye"].includes(message.toLowerCase());
  }

  private async handleExit(session: ClippySession): Promise<void> {
    const stats = await this.sessionManager.getSessionStats(session.id);
    this.ui.displayClippyMessage(
      `📎 What a great session! We exchanged ${stats.totalMessages} messages and used ${stats.toolsUsed} tools. Thanks for coding with me!`,
      "enthusiastic",
    );
  }

  // 🌅 Vaporwave-specific methods

  /**
   * 🌅 Show vaporwave welcome message
   */
  private async showVaporwaveWelcomeMessage(
    options: ClippyChatOptions,
  ): Promise<void> {
    const greeting = this.personality.getProfessionalGreeting();
    this.vaporwaveUI.displayVaporwaveMessage(greeting, "enthusiastic");

    // Vaporwave command guide
    console.log("");
    this.vaporwaveUI.displayVaporwaveMessage(
      "🌅 V A P O R W A V E   C O M M A N D S 🌅",
      "technical",
    );

    const commands = [
      { cmd: "help", desc: "Show vaporwave-themed help system" },
      { cmd: "status", desc: "Display retro-futuristic system status" },
      { cmd: "tools", desc: "List available coding tools" },
      { cmd: "context", desc: "View current project analysis" },
      { cmd: "vaporwave", desc: "Toggle vaporwave effects" },
      { cmd: "glitch", desc: "Activate glitch mode" },
    ];

    commands.forEach((item) => {
      console.log(
        chalk.hex("#00F5FF")(`    ⚡ ${item.cmd.padEnd(10)} - ${item.desc}`),
      );
    });

    console.log("");
    this.vaporwaveUI.displayVaporwaveMessage(
      "🎮 Current Configuration:",
      "helpful",
    );
    console.log(
      chalk.hex("#FF006E")(
        `    👾 Professional Mode: ${this.personality.getProfessionalMode()}`,
      ),
    );
    console.log(
      chalk.hex("#9D4EDD")(
        `    🌆 Technical Depth: ${this.personality.getTechnicalDepth()}`,
      ),
    );
    console.log(chalk.hex("#00F5FF")(`    ✨ Vaporwave Effects: ENGAGED`));
    console.log("");
  }

  /**
   * 🌅 Display vaporwave project context
   */
  private async displayVaporwaveProjectContext(
    session: ClippySession,
  ): Promise<void> {
    if (session.projectContext) {
      const context = session.projectContext;
      const primaryLang = context.languages[0];

      this.vaporwaveUI.displayVaporwaveMessage(
        `🌅 Scanning the digital waves... This is a ${context.project.type.type} project` +
          (primaryLang ? ` primarily using ${primaryLang.language}` : "") +
          ` with ${context.metrics.totalFiles} files!`,
        "technical",
      );

      if (context.clippyInsights.length > 0) {
        console.log("");
        this.vaporwaveUI.displayVaporwaveMessage(
          "💾 Vaporwave Project Insights:",
          "helpful",
        );
        context.clippyInsights.slice(0, 3).forEach((insight) => {
          console.log(chalk.hex("#39FF14")(`    📀 ${insight.message}`));
          if (insight.clippyComment) {
            console.log(
              chalk.hex("#FF6B35")(`       ${insight.clippyComment}`),
            );
          }
        });
      }
    }
    console.log("");
  }

  /**
   * 🌅 Handle vaporwave special commands
   */
  private handleVaporwaveCommands(
    message: string,
    session: ClippySession,
  ): boolean {
    const lowerMessage = message.toLowerCase();

    switch (lowerMessage) {
      case "vaporwave":
        this.vaporwaveUI.toggleEffect("glitch");
        return true;
      case "glitch":
        this.vaporwaveUI.displayGlitchEffect("Glitch mode activated! ✨");
        return true;
      case "chrome":
        this.vaporwaveUI.toggleEffect("chrome");
        return true;
      case "retro": {
        // Toggle back to classic UI
        this.useVaporwave = !this.useVaporwave;
        const mode = this.useVaporwave ? "VAPORWAVE" : "CLASSIC";
        this.vaporwaveUI.displayVaporwaveMessage(
          `🌅 Switching to ${mode} mode...`,
          "technical",
        );
        return true;
      }
      default:
        return false;
    }
  }

  /**
   * 🌅 Display vaporwave help system
   */
  private displayVaporwaveHelp(): void {
    this.vaporwaveUI.displayVaporwaveMessage(
      "🌅 V A P O R W A V E   H E L P   S Y S T E M 🌅",
      "technical",
    );

    console.log(chalk.hex("#00F5FF")("  ⚡ Vaporwave Commands:"));
    const commands = [
      { cmd: "help", desc: "Show this vaporwave-themed help system" },
      { cmd: "status", desc: "Display retro-futuristic system status" },
      { cmd: "tools", desc: "List all available coding tools" },
      { cmd: "context", desc: "View current project analysis" },
      { cmd: "vaporwave", desc: "Toggle vaporwave glitch effects" },
      { cmd: "glitch", desc: "Activate intense glitch mode" },
      { cmd: "chrome", desc: "Toggle retro chrome text effects" },
      { cmd: "retro", desc: "Switch between vaporwave and classic modes" },
      { cmd: "clear", desc: "Clear the screen with retro fade effect" },
      { cmd: "exit", desc: "End the vaporwave session and fade out" },
    ];

    commands.forEach((item) => {
      console.log(
        chalk.hex("#9D4EDD")(`    🌆 ${item.cmd.padEnd(12)} - ${item.desc}`),
      );
    });

    console.log("");
    this.vaporwaveUI.displayVaporwaveMessage(
      "🎮 Retro-Futuristic Capabilities:",
      "helpful",
    );
    const capabilities = [
      "📀 Enhanced code analysis with digital wave patterns",
      "🌅 Advanced refactoring with nostalgic optimization",
      "💾 Professional debugging with retro-futuristic insights",
      "⚡ Automated documentation with vaporwave aesthetics",
      "👾 Component creation with 90s arcade style",
    ];

    capabilities.forEach((capability) => {
      console.log(chalk.hex("#39FF14")(`    ${capability}`));
    });

    console.log("");
    this.vaporwaveUI.displayVaporwaveMessage(
      "🌊 Ride the digital waves into coding perfection!",
      "technical",
    );
    console.log("");
  }

  /**
   * 🌅 Display vaporwave status
   */
  private displayVaporwaveStatus(): void {
    this.vaporwaveUI.displayVaporwaveMessage(
      "🌅 V A P O R W A V E   S T A T U S 🌅",
      "technical",
    );

    const vaporwaveStatus = {
      "🌆 Professional Mode": this.personality.getProfessionalMode(),
      "📀 Technical Depth": this.personality.getTechnicalDepth(),
      "✨ Vaporwave Effects": "ENGAGED",
      "⚡ Glitch Mode": this.vaporwaveUI.hasEffect("glitch")
        ? "ACTIVE"
        : "STANDBY",
      "👾 Chrome Text": this.vaporwaveUI.hasEffect("chrome")
        ? "ACTIVE"
        : "STANDBY",
      "🌅 CRT Scanlines": "ENABLED",
      "🎮 Retro Synthesizer": "TUNED TO 1987",
    };

    this.vaporwaveUI.displayVaporwaveMessage(
      "📊 Digital Wave Analysis:",
      "technical",
    );
    Object.entries(vaporwaveStatus).forEach(([key, value]) => {
      if (
        key.includes("Mode") ||
        key.includes("Depth") ||
        key.includes("Professional")
      ) {
        console.log(chalk.hex("#FF006E")(`    ${key}: ${value}`));
      } else if (
        key.includes("Effects") ||
        key.includes("Glitch") ||
        key.includes("Chrome")
      ) {
        console.log(chalk.hex("#00F5FF")(`    ${key}: ${value}`));
      } else {
        console.log(chalk.hex("#9D4EDD")(`    ${key}: ${value}`));
      }
    });

    console.log("");
    this.vaporwaveUI.displayVaporwaveMessage(
      "🌊 Vaporwave systems at maximum nostalgic efficiency!",
      "enthusiastic",
    );
    console.log("");
  }

  /**
   * 🌅 Display vaporwave tools
   */
  private async displayVaporwaveTools(): Promise<void> {
    this.vaporwaveUI.displayVaporwaveMessage(
      "🛠️ V A P O R W A V E   A R S E N A L 🛠️",
      "technical",
    );

    const tools = await this.toolOrchestrator.listAvailableTools();
    console.log(
      chalk.hex("#00F5FF")(
        `  📀 Retro Tools Available: ${tools.length} digital instruments`,
      ),
    );

    const categories = [
      "file",
      "analysis",
      "search",
      "git",
      "build",
      "utility",
    ];
    categories.forEach((category) => {
      const categoryTools = tools.filter((t) => t.category === category);
      if (categoryTools.length > 0) {
        console.log(
          chalk.hex("#9D4EDD")(
            `\n  🌆 ${category.charAt(0).toUpperCase() + category.slice(1)} Collection (${categoryTools.length}):`,
          ),
        );
        categoryTools.forEach((tool) => {
          const icon = tool.confirmRequired ? "🔒" : "💾";
          console.log(chalk.hex("#39FF14")(`    ${icon} ${tool.name}`));
          console.log(chalk.hex("#FF6B35")(`       ${tool.description}`));
        });
      }
    });

    console.log("");
    this.vaporwaveUI.displayVaporwaveMessage(
      "🌊 All tools are calibrated for optimal retro-futuristic performance!",
      "helpful",
    );
    console.log("");
  }

  // 📎 Chat-focused methods

  /**
   * 📎 Start the main chat loop (new version)
   */
  private async startChattyChatLoop(session: ClippySession): Promise<void> {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: this.chatUI.getPrompt(),
      tabSize: 2,
      historySize: 100,
      removeHistoryDuplicates: true,
    });

    console.log("");
    rl.prompt();

    rl.on("line", async (input) => {
      const trimmedInput = input.trim();

      if (this.shouldExit(trimmedInput)) {
        await this.handleChattyExit(session);
        rl.close();
        return;
      }

      if (trimmedInput === "") {
        console.log("");
        rl.prompt();
        return;
      }

      try {
        await this.processChattyMessage(trimmedInput, session);
      } catch (error) {
        console.log(
          "\n❌ Error processing message:",
          error instanceof Error ? error.message : String(error),
        );
        console.log('Please try again or type "exit" to quit.\n');
      }

      rl.prompt();
    });

    rl.on("close", () => {
      this.chatUI.displayFarewell();
      process.exit(0);
    });

    rl.on("SIGINT", () => {
      console.log(
        '\n\n📎 Use "exit" to quit gracefully, or press Ctrl+C again to force quit.',
      );
    });
  }

  /**
   * 📎 Display project context in chat format
   */
  private async displayChattyProjectContext(
    session: ClippySession,
  ): Promise<void> {
    try {
      if (
        session.projectContext &&
        session.projectContext.languages &&
        session.projectContext.languages.length > 0
      ) {
        const context = session.projectContext;
        const primaryLang = context.languages[0];

        this.chatUI.displaySystemInfo(
          `This is a ${context.project?.type?.type || "unknown"} project` +
            (primaryLang ? ` primarily using ${primaryLang.language}` : "") +
            ` with ${context.metrics?.totalFiles || 0} files!`,
        );

        if (context.clippyInsights && context.clippyInsights.length > 0) {
          this.chatUI.displaySystemInfo("Key insights:");
          context.clippyInsights.slice(0, 2).forEach((insight) => {
            if (insight && insight.message) {
              console.log(`  • ${insight.message}`);
            }
          });
        }
      } else {
        this.chatUI.displaySystemInfo(
          'No project context available. Ask me to "analyze the project" to get started!',
        );
      }
    } catch (error) {
      console.error("📎 Error displaying project context:", error);
      this.chatUI.displaySystemInfo(
        "Could not display project context due to an error.",
      );
    }
  }

  /**
   * 📎 Display tools in chat format
   */
  private async displayChattyTools(): Promise<void> {
    this.chatUI.displaySystemInfo("Loading available tools...");

    const tools = await this.toolOrchestrator.listAvailableTools();

    this.chatUI.displaySystemInfo(`I have ${tools.length} tools available:`);

    const categories = [
      "file",
      "analysis",
      "search",
      "git",
      "build",
      "utility",
    ];

    categories.forEach((category) => {
      const categoryTools = tools.filter((t) => t.category === category);
      if (categoryTools.length > 0) {
        console.log(
          `\n  📂 ${category.charAt(0).toUpperCase() + category.slice(1)} (${categoryTools.length}):`,
        );
        categoryTools.slice(0, 3).forEach((tool) => {
          const icon = tool.confirmRequired ? "🔒" : "📎";
          console.log(`    ${icon} ${tool.name} - ${tool.description}`);
        });
        if (categoryTools.length > 3) {
          console.log(`    ... and ${categoryTools.length - 3} more`);
        }
      }
    });

    console.log("");
  }

  /**
   * 📎 Toggle professional mode with chat feedback
   */
  private toggleChattyProfessionalMode(session: ClippySession): void {
    const modes = ["casual", "structured", "enterprise"];
    const currentMode = this.personality.getProfessionalMode();
    const currentIndex = modes.indexOf(currentMode as any);
    const nextMode = modes[(currentIndex + 1) % modes.length];

    (this.personality as any).professional.professionalMode = nextMode;

    this.chatUI.displaySystemInfo(`Switched to ${nextMode} mode`);
    this.chatUI.displaySystemInfo(
      `Now functioning in ${nextMode} assistance mode`,
    );
  }

  /**
   * 📎 Handle exit with chat formatting
   */
  private async handleChattyExit(session: ClippySession): Promise<void> {
    const stats = await this.sessionManager.getSessionStats(session.id);
    this.chatUI.displayFarewell();
  }

  /**
   * 🌅 Display vaporwave context
   */
  private displayVaporwaveContext(session: ClippySession): void {
    if (session.projectContext) {
      const context = session.projectContext;
      this.vaporwaveUI.displayVaporwaveMessage(
        "🌅 D I G I T A L   W A V E   A N A L Y S I S 🌅",
        "technical",
      );

      console.log(
        chalk.hex("#00F5FF")(
          `  📀 Project Matrix: ${context.project.metadata.name || "Unknown Dimension"}`,
        ),
      );
      console.log(
        chalk.hex("#9D4EDD")(`  🌆 Digital Type: ${context.project.type.type}`),
      );
      console.log(
        chalk.hex("#39FF14")(
          `  ⚡ File Count: ${context.metrics.totalFiles} data streams`,
        ),
      );

      if (context.languages.length > 0) {
        const primary = context.languages[0];
        console.log(
          chalk.hex("#FF006E")(`  👾 Primary Language: ${primary.language}`),
        );
        console.log(
          chalk.hex("#FF6B35")(
            `    📊 Code Lines: ${primary.linesOfCode} retro elements`,
          ),
        );
        console.log(
          chalk.hex("#00F5FF")(
            `    🌅 File Streams: ${primary.fileCount} digital artifacts`,
          ),
        );
      }

      console.log("");
      this.vaporwaveUI.displayVaporwaveMessage(
        "🌊 Riding the waves of project analysis...",
        "helpful",
      );
      console.log(
        chalk.hex("#39FF14")(
          `  💡 Request "vaporwave analysis" for deeper nostalgic insights!`,
        ),
      );
    } else {
      this.vaporwaveUI.displayVaporwaveMessage(
        "🌅 No project matrix detected in the digital void...",
        "concerned",
      );
      console.log(
        chalk.hex("#00F5FF")(
          `  📀 Try asking me to "vaporwave analyze the project"!`,
        ),
      );
      console.log("");
    }
    console.log("");
  }
}

export default ClippyChatInterface;
