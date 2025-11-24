#!/usr/bin/env node

/**
 * 📎 Clippy CLI - Real AI Chat Interface!
 */

import { Command } from "commander";
import chalk from "chalk";
import { ClippyChatInterface } from "../chat/clippy-chat-interface";
import { ClippyConfig } from "../types/clippy-chat";

const program = new Command();

program
  .name("clippy")
  .description("📎 Clippy - Your AI Coding Assistant!")
  .version("1.0.0");

program
  .command("chat")
  .description("📎 Start Clippy's interactive chat interface")
  .action(async () => {
    // Check for API key
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      console.log(
        chalk.cyan("📎 Hello! I'm Clippy, your AI coding assistant!"),
      );
      console.log(
        chalk.gray(
          "I'm practically paperclip-shaped with excitement to help you!\n",
        ),
      );

      console.log(chalk.yellow("⚠️  OpenAI API Key Required!"));
      console.log(
        chalk.white("To enable AI features, set your OpenAI API key:"),
      );
      console.log(chalk.gray("export OPENAI_API_KEY=your-api-key-here"));
      console.log(chalk.gray("\n💡 Or run: npm run config"));
      process.exit(0);
    }

    console.log(chalk.cyan("📎 Hello! I'm Clippy, your AI coding assistant!"));
    console.log(
      chalk.green(
        "✅ OpenAI API key detected! Ready for AI-powered assistance!\n",
      ),
    );

    // Create Clippy configuration
    const config: ClippyConfig = {
      _provider: "openai",
      model: "gpt-3.5-turbo",
      apiKey: apiKey,
      enthusiasmLevel: "enthusiastic",
      nostalgiaLevel: "enhanced",
      punFrequency: "occasional",
      useAnimations: true,
      conversationStyle: "detailed",
      toolConfirmation: "auto",
      contextStrategy: "relevant",
    };

    try {
      // Start the real Clippy chat interface!
      const clippyInterface = new ClippyChatInterface(config);
      await clippyInterface.startClippySession();
    } catch (error) {
      console.error(chalk.red("📎 Oops! Something went wrong:"), error.message);
      process.exit(1);
    }
  });

program
  .command("generate <type> [name]")
  .description("📎 Quick: Generate code components")
  .action(async (type, name) => {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      console.log(
        chalk.cyan(
          `📎 It looks like you're trying to generate ${type}${name ? ` ${name}` : ""}!`,
        ),
      );
      console.log(
        chalk.gray(
          `🔧 I would generate a ${type}${name ? ` named ${name}` : ""} with best practices.\n`,
        ),
      );
      console.log(
        chalk.gray(
          "💡 Enable AI features with OPENAI_API_KEY to get real code generation!",
        ),
      );
      console.log(chalk.gray("   export OPENAI_API_KEY=your-api-key-here"));
      return;
    }

    console.log(
      chalk.cyan(
        `📎 It looks like you're trying to generate ${type}${name ? ` ${name}` : ""}!`,
      ),
    );
    console.log(
      chalk.gray(
        `🔧 Let me generate a ${type}${name ? ` named ${name}` : ""} with best practices...`,
      ),
    );

    const config: ClippyConfig = {
      _provider: "openai",
      model: "gpt-3.5-turbo",
      apiKey: apiKey,
      enthusiasmLevel: "enthusiastic",
      nostalgiaLevel: "enhanced",
      punFrequency: "occasional",
      useAnimations: true,
      conversationStyle: "detailed",
      toolConfirmation: "auto",
      contextStrategy: "relevant",
    };

    try {
      const clippyInterface = new ClippyChatInterface(config);

      // Get the Clippy API client directly for quick commands
      const { ClippyChatClient } = await import(
        "../core/ai-clippy-client-simple"
      );
      const { ClippyPersonality } = await import(
        "../core/ai/clippy-personality"
      );

      const personality = new ClippyPersonality(config);
      const apiClient = new ClippyChatClient(config, personality);

      const session = await clippyInterface.createSession();
      const response = await apiClient.chatWithClippy(
        `generate ${type}${name ? ` ${name}` : ""}`,
        session,
      );

      console.log(chalk.green(response));
    } catch (error) {
      console.error(
        chalk.red("📎 Oops! Something went wrong:"),
        error instanceof Error ? error.message : String(error),
      );
    }
  });

program
  .command("fix [file]")
  .description("📎 Quick: Fix bugs and issues")
  .action(async (file) => {
    console.log(
      chalk.cyan(`📎 I can help fix bugs${file ? ` in ${file}` : ""}!`),
    );
    console.log(chalk.gray(`🔧 I would analyze the code and suggest fixes.\n`));
    console.log(
      chalk.gray(
        "💡 Enable AI features with OPENAI_API_KEY to get actual bug fixes!",
      ),
    );
  });

program
  .command("config")
  .description("📎 Configure API keys and preferences")
  .action(async () => {
    console.log(chalk.cyan("📎 Clippy Configuration:\n"));
    console.log(chalk.white("To enable AI features, set your OpenAI API key:"));
    console.log(chalk.gray("export OPENAI_API_KEY=your-api-key-here\n"));

    if (process.env.OPENAI_API_KEY) {
      console.log(chalk.green("✅ API key is configured!"));
    } else {
      console.log(
        chalk.yellow(
          "❌ API key not found. Set OPENAI_API_KEY environment variable.",
        ),
      );
    }
  });

program
  .command("examples")
  .description("📎 Show example conversations and commands")
  .action(async () => {
    console.log(chalk.cyan("📎 Clippy Usage Examples:\n"));

    console.log(chalk.yellow("🚀 Quick Commands:"));
    console.log(
      chalk.white("  clippy generate component User") +
        chalk.gray("  # Generate React component"),
    );
    console.log(
      chalk.white("  clippy fix auth.ts") +
        chalk.gray("            # Fix bugs in a file"),
    );
    console.log(
      chalk.white("  clippy refactor dashboard") +
        chalk.gray("     # Refactor code"),
    );

    console.log(chalk.yellow("\n💬 Chat Interface:"));
    console.log(chalk.gray('  You: "Help me add error handling to this API"'));
    console.log(
      chalk.gray(
        '  Clippy: "📎 It looks like you\'re trying to improve error handling! Let me analyze the current code..."',
      ),
    );

    console.log(chalk.yellow("\n📋 Project Types I Can Help With:"));
    console.log(chalk.white("  • React/TypeScript applications"));
    console.log(chalk.white("  • Node.js APIs and services"));
    console.log(chalk.white("  • Python data science scripts"));
    console.log(chalk.white("  • General web development"));
  });

// Default to chat if no command
program.action(async () => {
  console.log(chalk.cyan("📎 Hello! I'm Clippy, your AI coding assistant!"));
  console.log(
    chalk.gray(
      "I'm practically paperclip-shaped with excitement to help you!\n",
    ),
  );
  console.log(chalk.gray('Run "clippy chat" to see all available commands!'));
});

program.parse();

export { program };
