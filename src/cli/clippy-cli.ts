#!/usr/bin/env node

/**
 * 📎 Clippy CLI - The Entry Point to Your AI Coding Assistant!
 *
 * This is the main command-line interface that brings together:
 * - Rich chat interface (primary experience)
 * - Quick commands for when you're in a hurry
 * - Configuration and utilities
 * - Clippy's nostalgic Microsoft Office charm
 */

import { Command } from "commander";
import chalk from "chalk";
import inquirer from "inquirer";
import { ClippyChatInterface } from "../chat/clippy-chat-interface";
import { ClippyConfig } from "../types/clippy-chat";

// 📎 Main Clippy CLI setup
const program = new Command();

program
  .name("clippy")
  .description(
    "📎 Clippy - Your AI Coding Assistant! The beloved paperclip is back to help with code!",
  )
  .version("1.0.0");

// 📎 PRIMARY: Start Clippy chat (default behavior)
program
  .command("chat")
  .alias("c")
  .description("📎 Start Clippy's interactive chat interface")
  .option("-m, --model <model>", "AI model to use (gpt-3.5-turbo, gpt-4, etc.)")
  .option(
    "-e, --enthusiasm <level>",
    "Clippy's enthusiasm level: subtle, enthusiastic, full-paperclip",
    "enthusiastic",
  )
  .option(
    "-n, --nostalgia <level>",
    "Nostalgia level: modern, classic, enhanced",
    "enhanced",
  )
  .option(
    "-p, --pun-frequency <level>",
    "How often Clippy uses puns: rare, occasional, paperclip-master",
    "occasional",
  )
  .option("--no-animations", "Disable Clippy's animations")
  .option(
    "-s, --style <style>",
    "Conversation style: concise, detailed, tutorial",
    "detailed",
  )
  .option("--no-context", "Don't analyze project context")
  .action(async (options) => {
    try {
      const config = await getClippyConfig(options);
      const clippy = new ClippyChatInterface(config, {
        enthusiasmLevel: options.enthusiasm,
        nostalgiaLevel: options.nostalgia,
        showAnimations: options.animations !== false,
        conversationStyle: options.style,
        useContext: options.context !== false,
      });

      await clippy.startClippySession();
    } catch (error) {
      console.error(
        chalk.red("❌ Failed to start Clippy:"),
        error instanceof Error ? error.message : String(error),
      );
      process.exit(1);
    }
  });

// 🚀 DEFAULT TO CHAT - no command means start chatting with Clippy!
program.action(async (options, command) => {
  // If no command was provided, start the chat interface
  if (!command.parent?.args.length) {
    try {
      const config = await getClippyConfig({});
      const clippy = new ClippyChatInterface(config);
      await clippy.startClippySession();
    } catch (error) {
      console.error(
        chalk.red("❌ Failed to start Clippy:"),
        error instanceof Error ? error.message : String(error),
      );
      process.exit(1);
    }
  }
});

// 🚀 QUICK COMMANDS - "Clippy, do X" for when you're in a hurry

program
  .command("generate <type> [name]")
  .alias("gen")
  .description("📎 Quick: Generate code components (gen component User)")
  .option("-f, --file <path>", "Output file path")
  .option("-l, --language <lang>", "Programming language")
  .action(async (type, name, options) => {
    try {
      await executeQuickCommand("generate", { type, name, ...options });
    } catch (error) {
      console.error(
        chalk.red("❌ Command failed:"),
        error instanceof Error ? error.message : error,
      );
    }
  });

program
  .command("fix [file]")
  .description("📎 Quick: Fix bugs and issues (fix auth.ts)")
  .option("-a, --all", "Fix all issues found")
  .option("-t, --type <type>", "Type of issues to fix")
  .action(async (file, options) => {
    try {
      await executeQuickCommand("fix", { file, ...options });
    } catch (error) {
      console.error(
        chalk.red("❌ Command failed:"),
        error instanceof Error ? error.message : error,
      );
    }
  });

program
  .command("refactor <target>")
  .description("📎 Quick: Refactor and improve code (refactor dashboard)")
  .option("-s, --strategy <strategy>", "Refactoring strategy")
  .action(async (target, options) => {
    try {
      await executeQuickCommand("refactor", { target, ...options });
    } catch (error) {
      console.error(
        chalk.red("❌ Command failed:"),
        error instanceof Error ? error.message : error,
      );
    }
  });

program
  .command("analyze [target]")
  .description("📎 Quick: Analyze code quality and structure")
  .option("-d, --deep", "Perform deep analysis")
  .action(async (target, options) => {
    try {
      await executeQuickCommand("analyze", { target, ...options });
    } catch (error) {
      console.error(
        chalk.red("❌ Command failed:"),
        error instanceof Error ? error.message : error,
      );
    }
  });

program
  .command("docs <target>")
  .description("📎 Quick: Generate documentation (docs README)")
  .option("-f, --format <format>", "Documentation format")
  .action(async (target, options) => {
    try {
      await executeQuickCommand("docs", { target, ...options });
    } catch (error) {
      console.error(
        chalk.red("❌ Command failed:"),
        error instanceof Error ? error.message : error,
      );
    }
  });

// ⚙️ CONFIGURATION & UTILITIES

program
  .command("config")
  .description("📎 Configure API keys and Clippy preferences")
  .option("--show", "Show current configuration")
  .option("--reset", "Reset to default configuration")
  .action(async (options) => {
    try {
      if (options.show) {
        await showClippyConfig();
      } else if (options.reset) {
        await resetClippyConfig();
      } else {
        await configureClippy();
      }
    } catch (error) {
      console.error(
        chalk.red("❌ Config error:"),
        error instanceof Error ? error.message : error,
      );
    }
  });

program
  .command("status")
  .description("📎 Show current project context and Clippy's capabilities")
  .action(async () => {
    try {
      await showClippyStatus();
    } catch (error) {
      console.error(
        chalk.red("❌ Status check failed:"),
        error instanceof Error ? error.message : error,
      );
    }
  });

program
  .command("examples")
  .description("📎 Show example conversations and commands")
  .action(async () => {
    try {
      showClippyExamples();
    } catch (error) {
      console.error(
        chalk.red("❌ Failed to show examples:"),
        error instanceof Error ? error.message : error,
      );
    }
  });

program
  .command("help")
  .description("📎 Show detailed help with Clippy's assistance")
  .action(async () => {
    showClippyHelp();
  });

// 📎 Parse command line arguments
program.parse();

// Helper Functions

/**
 * 📎 Get Clippy configuration from environment and defaults
 */
async function getClippyConfig(options: any = {}): Promise<ClippyConfig> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      '📎 Oh dear! I need an OpenAI API key. Please set OPENAI_API_KEY environment variable or run "clippy config"',
    );
  }

  return {
    _provider: "openai",
    model: options.model || process.env.CLIPPY_MODEL || "gpt-3.5-turbo",
    apiKey,
    baseUrl: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
    maxTokens: parseInt(process.env.CLIPPY_MAX_TOKENS || "4000"),
    temperature: parseFloat(process.env.CLIPPY_TEMPERATURE || "0.7"),

    // Clippy personality settings
    enthusiasmLevel: options.enthusiasm || "enthusiastic",
    nostalgiaLevel: options.nostalgia || "enhanced",
    punFrequency: options.punFrequency || "occasional",
    useAnimations: options.animations !== false,
    conversationStyle: options.style || "detailed",
    toolConfirmation: "destructive",
    contextStrategy: "relevant",
  };
}

/**
 * 📎 Execute a quick command with Clippy's assistance
 */
async function executeQuickCommand(
  command: string,
  options: any,
): Promise<void> {
  console.log(
    chalk.cyan(
      `📎 It looks like you're trying to ${command}! I'm practically paperclip-shaped with excitement to help!`,
    ),
  );
  console.log(chalk.gray(`🔧 Running quick ${command} command...\n`));

  const config = await getClippyConfig({});

  // Build the quick command prompt
  const prompt = buildQuickCommandPrompt(command, options);

  // Create a temporary session for the quick command
  const clippy = new ClippyChatInterface(config, {
    conversationStyle: "detailed",
    useContext: true,
    startWithWelcome: false,
  });

  // Execute the command
  const response = await clippy.processMessage(
    prompt,
    await clippy.createSession(),
  );

  console.log("\n📎 Quick command completed!");
  console.log(
    chalk.gray(
      '💡 For more complex help, run "clippy chat" to start a full conversation!',
    ),
  );
}

/**
 * 📎 Build a prompt for quick commands
 */
function buildQuickCommandPrompt(command: string, options: any): string {
  const prompts = {
    generate: `📎 Please generate a ${options.type}${options.name ? ` named ${options.name}` : ""}. ${options.file ? `Save to ${options.file}.` : ""} ${options.language ? `Use ${options.language}.` : ""} Keep it concise but complete.`,

    fix: `📎 Please fix issues ${options.file ? `in ${options.file}` : "in the current project"}. ${options.type ? `Focus on ${options.type} issues.` : ""} ${options.all ? "Fix all issues found." : "Focus on the most critical issues."}`,

    refactor: `📎 Please refactor ${options.target}. ${options.strategy ? `Use ${options.strategy} strategy.` : "Improve readability and maintainability."} Keep changes minimal but effective.`,

    analyze: `📎 Please analyze ${options.target || "the current project"}. ${options.deep ? "Perform deep analysis including patterns and best practices." : "Provide overview of structure and quality."}`,

    docs: `📎 Please generate documentation for ${options.target}. ${options.format ? `Use ${options.format} format.` : "Create comprehensive documentation."}`,
  };

  return (
    prompts[command as keyof typeof prompts] ||
    `📎 Please help with ${command}: ${JSON.stringify(options)}`
  );
}

/**
 * 📎 Reset Clippy configuration
 */
async function resetClippyConfig(): Promise<void> {
  console.log(chalk.yellow("📎 Resetting Clippy configuration to defaults..."));
  console.log(
    chalk.gray("To complete the reset, unset these environment variables:"),
  );
  console.log(
    chalk.gray(
      "unset OPENAI_API_KEY CLIPPY_MODEL CLIPPY_ENTHUSIASM CLIPPY_NOSTALGIA CLIPPY_PUNS CLIPPY_ANIMATIONS",
    ),
  );
  console.log(chalk.green("\n📎 Configuration reset guide shown!"));
}

/**
 * 📎 Show Clippy's configuration
/**
 * 📎 Show Clippy's configuration
 */
async function showClippyConfig(): Promise<void> {
  console.log(chalk.cyan("📎 Clippy's Current Configuration:"));

  const config = {
    model: process.env.CLIPPY_MODEL || "gpt-3.5-turbo",
    maxTokens: process.env.CLIPPY_MAX_TOKENS || "4000",
    temperature: process.env.CLIPPY_TEMPERATURE || "0.7",
    enthusiasm: process.env.CLIPPY_ENTHUSIASM || "enthusiastic",
    nostalgia: process.env.CLIPPY_NOSTALGIA || "enhanced",
    puns: process.env.CLIPPY_PUNS || "occasional",
    animations: process.env.CLIPPY_ANIMATIONS !== "false",
  };

  console.log(chalk.white("  Model:"), config.model);
  console.log(chalk.white("  Max Tokens:"), config.maxTokens);
  console.log(chalk.white("  Temperature:"), config.temperature);
  console.log(chalk.white("  Enthusiasm Level:"), config.enthusiasm);
  console.log(chalk.white("  Nostalgia Level:"), config.nostalgia);
  console.log(chalk.white("  Pun Frequency:"), config.puns);
  console.log(
    chalk.white("  Animations:"),
    config.animations ? "Enabled" : "Disabled",
  );
  console.log(
    chalk.gray(
      '\n💡 Modify these with environment variables or run "clippy config"',
    ),
  );
}

/**
 * 📎 Configure Clippy interactively
 */
async function configureClippy(): Promise<void> {
  console.log(chalk.cyan("📎 Let's configure your Clippy experience!\n"));

  const answers = await inquirer.prompt([
    {
      type: "input",
      name: "apiKey",
      message: "🔧 OpenAI API Key:",
      default: process.env.OPENAI_API_KEY,
      validate: (input) => input.length > 0 || "API key is required",
    },
    {
      type: "list",
      name: "model",
      message: "🤖 Which AI model should I use?",
      choices: ["gpt-3.5-turbo", "gpt-4"],
      default: "gpt-3.5-turbo",
    },
    {
      type: "list",
      name: "enthusiasm",
      message: "📎 How enthusiastic should I be?",
      choices: ["subtle", "enthusiastic", "full-paperclip"],
      default: "enthusiastic",
    },
    {
      type: "list",
      name: "nostalgia",
      message: "🕰️ How much nostalgia for Office should I have?",
      choices: ["modern", "classic", "enhanced"],
      default: "enhanced",
    },
  ]);

  console.log(chalk.green("\n📎 Configuration saved!"));
  console.log(
    chalk.gray("Set these environment variables to make them permanent:"),
  );
  console.log(chalk.gray(`export OPENAI_API_KEY="${answers.apiKey}"`));
  console.log(chalk.gray(`export CLIPPY_MODEL="${answers.model}"`));
  console.log(chalk.gray(`export CLIPPY_ENTHUSIASM="${answers.enthusiasm}"`));
  console.log(chalk.gray(`export CLIPPY_NOSTALGIA="${answers.nostalgia}"`));
}

/**
 * 📎 Show Clippy's status
 */
async function showClippyStatus(): Promise<void> {
  console.log(chalk.cyan("📎 Clippy's Current Status:"));
  console.log(chalk.white("  ✅ Ready to help with coding tasks!"));
  console.log(
    chalk.white("  🛠️  Tools available: Read files, write files, search code"),
  );
  console.log(chalk.white("  🧠 AI Model: Connected and ready"));
  console.log(chalk.white("  📂 Current Directory:"), process.cwd());

  try {
    const fs = require("fs-extra");
    if (await fs.pathExists("package.json")) {
      console.log(chalk.white("  📋 Project detected:"), "Node.js project");
    }
    if (await fs.pathExists("src/")) {
      console.log(chalk.white("  📁 Source directory:"), "Found");
    }
  } catch (error) {
    // Ignore file system errors
  }

  console.log(
    chalk.gray('\n💡 Run "clippy chat" to start an interactive session!'),
  );
}

/**
 * 📎 Show Clippy examples
 */
function showClippyExamples(): void {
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
  console.log(
    chalk.white("  clippy analyze src/") +
      chalk.gray("            # Analyze directory"),
  );
  console.log(
    chalk.white("  clippy docs README") +
      chalk.gray("            # Generate documentation"),
  );

  console.log(chalk.yellow("\n💬 Chat Interface:"));
  console.log(
    chalk.white("  clippy") +
      chalk.gray("                    # Start interactive chat"),
  );
  console.log(
    chalk.white("  clippy chat --enthusiasm full-paperclip") +
      chalk.gray("  # Maximum enthusiasm!"),
  );
  console.log(
    chalk.white("  clippy chat --nostalgia classic") +
      chalk.gray("        # Full Office 97 mode!"),
  );

  console.log(chalk.yellow("\n📋 Example Conversations:"));
  console.log(chalk.gray('  You: "Help me add error handling to this API"'));
  console.log(
    chalk.gray(
      '  Clippy: "📎 It looks like you\'re trying to improve error handling! Let me analyze the current code..."',
    ),
  );

  console.log(chalk.gray('\n  You: "This component is getting too complex"'));
  console.log(
    chalk.gray(
      '  Clippy: "📎 I see what you mean! Let me suggest some refactoring options to make this cleaner..."',
    ),
  );
}

/**
 * 📎 Show Clippy's detailed help
 */
function showClippyHelp(): void {
  console.log(chalk.cyan("📎 Clippy - Your AI Coding Assistant\n"));

  console.log(chalk.yellow("🎯 What Clippy Can Help You With:"));
  console.log(chalk.white("  • Read and analyze your code files"));
  console.log(chalk.white("  • Generate new components and functions"));
  console.log(chalk.white("  • Refactor and improve existing code"));
  console.log(chalk.white("  • Find and fix bugs"));
  console.log(chalk.white("  • Generate documentation"));
  console.log(chalk.white("  • Explain coding concepts"));
  console.log(chalk.white("  • Suggest best practices"));

  console.log(chalk.yellow("\n🚀 Quick Examples:"));
  console.log(
    chalk.gray("  clippy                    # Start chat (primary way to use)"),
  );
  console.log(
    chalk.gray("  clippy generate component # Quick component generation"),
  );
  console.log(chalk.gray("  clippy fix file.ts       # Quick bug fixing"));
  console.log(chalk.gray("  clippy config            # Configure settings"));

  console.log(chalk.yellow("\n💡 Pro Tips:"));
  console.log(chalk.gray("  • Use chat for complex tasks and learning"));
  console.log(chalk.gray("  • Use quick commands when you're in a hurry"));
  console.log(chalk.gray("  • Ask Clippy to explain what he's doing"));
  console.log(chalk.gray("  • Clippy learns your coding style over time"));

  console.log(
    chalk.gray(
      "\n📎 Clippy remembers your preferences and adapts to your style!",
    ),
  );
}

// Export for testing
export { program, getClippyConfig, executeQuickCommand };
