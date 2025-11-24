#!/usr/bin/env node

import { Command } from "commander";
import { generateCommand } from "./commands/generate";
import { refactorCommand } from "./commands/refactor";
import { analyzeCommand } from "./commands/analyze";
import { analyzeProjectCommand } from "./commands/analyze-project";
import { docsCommand } from "./commands/docs";
import { configCommand } from "./commands/config";
import { chatCommand } from "./commands/chat";
import { askCommand } from "./commands/ask";

const program = new Command();

program
  .name("clippy")
  .description("📎 AI-powered code review and analysis tool")
  .version("1.0.0");

// Register commands
program.addCommand(configCommand);
program.addCommand(askCommand);
program.addCommand(chatCommand);
program.addCommand(analyzeProjectCommand);
program.addCommand(generateCommand);
program.addCommand(refactorCommand);
program.addCommand(analyzeCommand);
program.addCommand(docsCommand);

// Global error handling
program.on("command:*", () => {
  console.error("Invalid command: %s", program.args.join(" "));
  program.help();
});

// Parse command line arguments
program.parse();

// If no command provided, show help
if (!process.argv.slice(2).length) {
  program.help();
}
