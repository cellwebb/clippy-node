#!/usr/bin/env node

/**
 * 🌅 Clippy Vaporwave Client - Main Entry Point
 *
 * The retro-futuristic command line interface for Clippy AI
 * with maximum vaporwave aesthetics and nostalgia!
 */

import { Command } from "commander";
import { ClippyChatInterface } from "../chat/clippy-chat-interface";
import { ClippyConfig } from "../types/clippy-chat";
import ModernVaporwaveUI from "../chat/ui/modern-vaporwave-ui";
import { runVaporwaveDemo } from "../chat/demo/vaporwave-demo";
import { server } from "../chat/demo/web-demo";
import * as dotenv from "dotenv";

// Load environment variables from .env if it exists
dotenv.config();

const program = new Command();

function getColor(_hex: string) {
  return (text: string) => {
    // Simple color function that works with chalk when available
    return text; // Will be replaced by modern UI
  };
}

// 🌅 Create default vaporwave configuration
function createVaporwaveConfig(): ClippyConfig {
  return {
    _provider: "openai",
    apiKey: process.env.OPENAI_API_KEY || "",
    model: "gpt-3.5-turbo",
    maxTokens: 2000,
    temperature: 0.7,
    enthusiasmLevel: "maximum",
    nostalgiaLevel: "vaporwave",
    punFrequency: "occasional",
    useAnimations: true,
    conversationStyle: "detailed",
    toolConfirmation: "auto",
    contextStrategy: "relevant",
    professionalMode: "structured",
    technicalDepth: "comprehensive",
    formality: "professional",
    includeContext: true,
    proactiveGuidance: true,
    showProgressDetail: true,
    errorRecoveryLevel: "comprehensive",
    useVaporwave: true,
  };
}

// 🌅 Main chat command
program
  .name("clippy-vaporwave")
  .description(
    "🌅 Clippy AI with retro-futuristic vaporwave interface - Maximum nostalgia!",
  )
  .version("1.987")
  .option(
    "-k, --key <key>",
    "OpenAI API key (or set OPENAI_API_KEY environment variable)",
  )
  .option("-m, --model <model>", "AI model to use", "gpt-3.5-turbo")
  .option("-s, --session <sessionId>", "Resume an existing chat session")
  .option(
    "--no-vaporwave",
    "Disable vaporwave effects (why would you do this?!)",
  )
  .option("--no-animations", "Disable retro animations")
  .option("--enthusiasm <level>", "Set enthusiasm level", "maximum")
  .option("--nostalgia <level>", "Set nostalgia level", "vaporwave")
  .action(async (options) => {
    const config = createVaporwaveConfig();

    // Initialize modern UI
    const modernUI = new ModernVaporwaveUI(
      { personality: "professional" } as any,
      options.noVaporwave
        ? {
            name: "Clean Mode",
            colors: {
              primary: "#3B82F6", // Clean blue
              secondary: "#10B981", // Green
              accent: "#8B5CF6", // Purple
              success: "#059669", // Dark green
              warning: "#D97706", // Orange
              error: "#DC2626", // Red
              muted: "#6B7280", // Gray
              text: "#F3F4F6", // Clean white
              background: "#111827", // Dark background
            },
            typography: {
              headings: "normal",
              borders: "sharp",
              spacing: "compact",
            },
            effects: {
              enabled: false,
              subtle: true,
              animations: false,
            },
          }
        : undefined,
    );

    await modernUI.showWelcome();

    // Override config with command line options
    if (options.key) config.apiKey = options.key;
    if (options.model) config.model = options.model;
    if (!options.vaporwave) config.useVaporwave = false;
    if (!options.animations) config.useAnimations = false;
    if (options.enthusiasm) config.enthusiasmLevel = options.enthusiasm as any;
    if (options.nostalgia) config.nostalgiaLevel = options.nostalgia as any;

    if (!config.apiKey) {
      modernUI.displayMessage(
        "No API key provided! Please set OPENAI_API_KEY environment variable or use --key option",
        "error",
      );
      process.exit(1);
    }

    try {
      const chatInterface = new ClippyChatInterface(config, {
        sessionId: options.session,
        useContext: true,
        conversationStyle: "detailed",
      });

      await chatInterface.startClippySession({
        sessionId: options.session,
        useContext: true,
        conversationStyle: "detailed",
      });
    } catch (error) {
      modernUI.displayMessage(
        error instanceof Error ? error.message : String(error),
        "error",
      );
      process.exit(1);
    }
  });

// 🎮 Demo command
program
  .command("demo")
  .description("🎮 Run the vaporwave UI demo to see retro-futuristic effects")
  .option("--glitch", "Enable intense glitch mode")
  .option("--chrome", "Enable chrome text effects")
  .option("--scanlines", "Enable CRT scanline effects")
  .action(async () => {
    const modernUI = new ModernVaporwaveUI({
      personality: "professional",
    } as any);
    await modernUI.showWelcome();
    modernUI.displayMessage("Launching vaporwave demo system...", "highlight");

    try {
      await runVaporwaveDemo();
    } catch (error) {
      modernUI.displayMessage(String(error), "error");
      process.exit(1);
    }
  });

// 🌐 Web demo command
program
  .command("web")
  .description("🌐 Start web server for HTML vaporwave interface")
  .option("-p, --port <port>", "Port to run the web server on", "3001")
  .action((options) => {
    const modernUI = new ModernVaporwaveUI({
      personality: "professional",
    } as any);

    modernUI.displayMessage(
      `Starting vaporwave web server on port ${options.port}...`,
      "info",
    );

    // Override default port
    process.env.PORT = options.port;

    modernUI.displayMessage(
      `Open your browser at: http://localhost:${options.port}`,
      "highlight",
    );

    try {
      server.listen(parseInt(options.port));
    } catch (error) {
      modernUI.displayMessage(`Web server failed to start: ${error}`, "error");
      process.exit(1);
    }
  });

// 📊 Status command
program
  .command("status")
  .description("📊 Display vaporwave system status")
  .action(() => {
    const modernUI = new ModernVaporwaveUI({
      personality: "professional",
    } as any);

    const statusData = [
      {
        PROPERTY: "VAPORWAVE MODE",
        STATUS: "ENGAGED",
      },
      {
        PROPERTY: "NOSTALGIA LEVEL",
        STATUS: "MAXIMUM",
      },
      {
        PROPERTY: "RETRO SYNTHESIZER",
        STATUS: "TUNED TO 1987",
      },
      {
        PROPERTY: "CLIPPY MOOD",
        STATUS: "TOTALLY RADICAL",
      },
      {
        PROPERTY: "AI ASSISTANT",
        STATUS: "READY TO HELP",
      },
      {
        PROPERTY: "SYSTEM",
        STATUS: "OPERATIONAL",
      },
    ];

    modernUI.displayTable(statusData);
    modernUI.displayMessage("All systems are go! Ready for coding!", "success");
  });

// 🌅 Parse command line arguments
program.parse();

// 🎯 Handle case where no command is provided
if (!process.argv.slice(2).length) {
  (async () => {
    const modernUI = new ModernVaporwaveUI({
      personality: "professional",
    } as any);
    await modernUI.showWelcome();

    modernUI.displayMessage("Available commands:", "info");
    const commands = [
      "help        Show this help message",
      "chat        Start vaporwave chat session (default)",
      "demo        Run vaporwave UI demo",
      "web         Start web interface demo",
      "status      Show system status",
    ];

    commands.forEach((cmd) => modernUI.displayMessage(`  ${cmd}`, "info"));
    modernUI.displayMessage(
      "Or just run the chat and start your adventure!",
      "highlight",
    );
  })();
}
