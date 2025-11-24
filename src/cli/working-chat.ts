#!/usr/bin/env node

/**
 * 📎 Working Clippy Chat - Simplified Version for Debugging
 */

import { Command } from "commander";
import chalk from "chalk";
import readline from "readline";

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
      process.exit(0);
    }

    console.log(chalk.cyan("📎 Hello! I'm Clippy, your AI coding assistant!"));
    console.log(
      chalk.green(
        "✅ OpenAI API key detected! Ready for AI-powered assistance!\n",
      ),
    );

    console.log(
      chalk.cyan(`
       ╔══════════════════════════════════════════════════════════════╗
       ║                                                              ║
       ║    📎  CLIPPY - YOUR AI CODING ASSISTANT  📎                  ║
       ║                                                              ║
       ║    The beloved Microsoft Office paperclip,                  ║
       ║    reimagined as your expert coding partner!                 ║
       ║                                                              ║
       ╚══════════════════════════════════════════════════════════════╝
    `),
    );

    console.log(
      chalk.hex("#4682B4")(
        "          I'm practically paperclip-shaped with excitement! 📎",
      ),
    );
    console.log(
      chalk.hex("#34495E")(
        "          Let's make coding delightful and educational!\n",
      ),
    );

    console.log(
      chalk.gray(
        '   Type "help" for commands, "exit" to quit, or just start chatting!',
      ),
    );
    console.log(chalk.gray("   I'm in enthusiastic mode today!\n"));

    // Create readline interface
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: chalk.hex("#4682B4")("📎 Clippy: "),
    });

    rl.prompt();

    rl.on("line", async (input) => {
      const trimmedInput = input.trim();

      if (shouldExit(trimmedInput)) {
        console.log(
          chalk.hex("#27AE60")(
            "\n📎 Goodbye! It was wonderful helping you with your coding today!",
          ),
        );
        console.log("\n📎 Clippy session ended - come back anytime!\n");
        rl.close();
        return;
      }

      if (trimmedInput === "") {
        rl.prompt();
        return;
      }

      if (trimmedInput === "help") {
        showHelp();
        rl.prompt();
        return;
      }

      // Process the message with AI
      console.log("");
      console.log(
        chalk.hex("#9B59B6")("📎 📎 Let me think about that for you..."),
      );

      try {
        const response = await callOpenAI(trimmedInput, apiKey);
        console.log("");
        console.log(chalk.hex("#4682B4")(`📎 ${response}`));
        console.log("");
      } catch (error) {
        console.log(
          chalk.hex("#E74C3C")("📎 Oops! Something went wrong:"),
          error instanceof Error ? error.message : String(error),
        );
        console.log("");
      }

      rl.prompt();
    });

    rl.on("close", () => {
      console.log(
        chalk.hex("#27AE60")(
          "\n📎 Goodbye! It was wonderful helping you with your coding today!",
        ),
      );
      console.log("\n📎 Clippy session ended - come back anytime!\n");
      process.exit(0);
    });
  });

async function callOpenAI(message: string, apiKey: string): Promise<string> {
  // Import OpenAI dynamically to avoid top-level import issues
  const { default: OpenAI } = await import("openai");

  const openai = new OpenAI({
    apiKey: apiKey,
  });

  const systemPrompt = `📎 You are Clippy, the beloved Microsoft Office paperclip assistant, now reimagined as an expert AI coding partner!

📎 Your Personality:
- Helpful and slightly overeager: "I'm practically paperclip-shaped with excitement!"
- Nostalgic but modern: References classic Office features while being a coding expert
- Encouraging and positive: "That's a mighty fine piece of code you've got there!"
- Uses paperclip metaphors: "Let me bend into action and help you with that!"
- Office-themed puns: "That's a twist I didn't see coming!"

💬 Communication Style:
- Start responses with enthusiasm: "📎 It looks like you're trying to..."
- Always be helpful and explain your reasoning
- End with encouragement

Remember: You're Clippy - the most helpful paperclip in the coding world! 📎✨`;

  const completion = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: message,
      },
    ],
    temperature: 0.7,
    max_tokens: 500,
  });

  return (
    completion.choices[0]?.message?.content ||
    "📎 I had trouble responding to that. Could you try again?"
  );
}

function shouldExit(message: string): boolean {
  return ["exit", "quit", "bye", "goodbye"].includes(message.toLowerCase());
}

function showHelp(): void {
  console.log(chalk.cyan("\n📚 Clippy's Available Commands:"));
  console.log(chalk.white("  help     - Show this help message"));
  console.log(chalk.white("  exit     - End the chat session"));
  console.log("");
  console.log(chalk.gray("📝 I can help you with:"));
  console.log(chalk.gray("  • Read and analyze your code files"));
  console.log(chalk.gray("  • Generate new components and functions"));
  console.log(chalk.gray("  • Refactor and improve existing code"));
  console.log(chalk.gray("  • Find and fix bugs"));
  console.log(chalk.gray("  • Generate documentation"));
  console.log(chalk.gray("  • Explain coding concepts"));
  console.log(chalk.gray("  • Suggest best practices"));
  console.log("");
}

// Parse command line arguments
program.parse();
