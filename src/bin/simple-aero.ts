#!/usr/bin/env node

/**
 * 🌊 Simple Clippy Aero - Frutiger Aero Terminal Interface
 *
 * Experience the glassy optimism of Windows Vista/7 era
 * with Clippy's helpful AI assistance!
 */

import { Command } from "commander";
import chalk from "chalk";
import { runSimpleAeroDemo } from "../ui/aero/simple-aero-demo";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

const program = new Command();

// 🌊 Frutiger Aero ASCII Banner
const aeroBanner = `
${chalk.hex("#F0F8FF")("╔══════════════════════════════════════════════════════════════╗")}
${chalk.hex("#4A90E2")("║")} ${chalk.hex("#00A4CC")("🌊 CLIPPY AERO - FUTURE IS OPTIMISTIC 🌊")} ${chalk.hex("#4A90E2")("║")}
${chalk.hex("#00A4CC")("╠══════════════════════════════════════════════════════════════╣")}
${chalk.hex("#E8F4FD")("║")} ${chalk.hex("#FF8C00")("Experience the glassy elegance of Frutiger Aero")} ${chalk.hex("#E8F4FD")("║")}
${chalk.hex("#B8D4E3")("╚══════════════════════════════════════════════════════════════╝")}
${chalk.hex("#4A90E2")("    ✨ Glass panels • Smooth gradients • Optimistic design ✨")}
${chalk.hex("#E8F4FD")("    📎 Professional AI assistant with Windows Vista aesthetic 📎")}
${chalk.hex("#00A4CC")("    🌅 Your coding journey has never looked so beautiful! 🌅")}
`;

// 📎 Welcome message
const welcomeMessage = `
${chalk.hex("#4A90E2")("📎 Welcome to the glassy future! I'm Clippy with stunning Frutiger Aero style! 📎")}

${chalk.hex("#00A4CC")("🌊 Let's ride the beautiful glassy waves of professional assistance! 🌊")}

${chalk.hex("#FF8C00")("✨ Experience optimism, clarity, and modern terminal design! ✨")}
`;

// 🎨 Create glass panel
function createGlassPanel(
  title: string,
  content: string[],
  color: string = "#F0F8FF",
): string {
  const borderColor = chalk.hex("#8DA5BE");
  const bgColor = chalk.hex(color);

  const maxWidth = 52;
  const padding = 2;
  const contentWidth = maxWidth - padding * 2 - 4;

  let result = "";

  // Top border with title
  if (title) {
    const titlePadding = Math.floor((maxWidth - title.length - 4) / 2);
    result += borderColor(
      `${"═".repeat(titlePadding)} ${title} ${"═".repeat(titlePadding)}\n`,
    );
    result += borderColor("╔" + "═".repeat(maxWidth - 2) + "╗\n");
  } else {
    result += borderColor("╔" + "═".repeat(maxWidth - 2) + "╗\n");
  }

  // Content
  content.forEach((line) => {
    const wrappedLine = wrapText(line, contentWidth);
    wrappedLine.forEach((wrapped) => {
      const paddedLine = wrapped.padEnd(contentWidth);
      result +=
        borderColor("│") +
        bgColor(" ".repeat(padding) + paddedLine + " ".repeat(padding)) +
        borderColor("│\n");
    });
  });

  // Bottom border
  result += borderColor("╚" + "═".repeat(maxWidth - 2) + "╝");

  return result;
}

function wrapText(text: string, width: number): string[] {
  if (text.length <= width) return [text];

  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  words.forEach((word) => {
    if ((currentLine + word).length <= width) {
      currentLine += (currentLine ? " " : "") + word;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  });

  if (currentLine) lines.push(currentLine);
  return lines;
}

// 🌊 Main chat command
program
  .name("clippy-aero")
  .description("🌊 Clippy AI with Frutiger Aero glassy terminal interface")
  .version("2.0")
  .option(
    "-k, --key <key>",
    "OpenAI API key (or set OPENAI_API_KEY environment variable)",
  )
  .option("-m, --model <model>", "AI model to use", "gpt-3.5-turbo")
  .option("--no-glass", "Disable glass effects")
  .option("--theme <theme>", "Choose color theme", "default")
  .action(async (options) => {
    console.log(aeroBanner);
    console.log(welcomeMessage);

    if (!process.env.OPENAI_API_KEY && !options.key) {
      console.log(
        createGlassPanel(
          "🚨 AERO ERROR",
          [
            "",
            chalk.hex("#FF4444")("No API key provided!"),
            chalk.hex("#00A4CC")(
              "Set OPENAI_API_KEY environment variable or use --key option",
            ),
            chalk.hex("#4A90E2")(
              "Your glassy coding journey awaits the authentication key... 💫",
            ),
            "",
          ],
          "#F0F8FF",
        ),
      );
      process.exit(1);
    }

    console.log(chalk.hex("#00C851")("✨ Initializing glassy interface... ✨"));
    console.log(
      chalk.hex("#00A4CC")("📎 Loading Frutiger Aero components... 📎"),
    );
    console.log(
      chalk.hex("#FF8C00")("🌅 Preparing optimistic experience... 🌅"),
    );
    console.log("");
    console.log(
      createGlassPanel(
        "🎉 Ready to Start!",
        [
          "",
          chalk.hex("#4A90E2")("🌊 The Frutiger Aero interface is ready!"),
          chalk.hex("#00A4CC")("📎 Clippy is prepared to assist with style!"),
          chalk.hex("#FF8C00")(
            "💫 Experience the beauty of modern terminal design",
          ),
          chalk.hex("#00C851")(
            '🎮 Run "clippy-aero demo" to see the full interface!',
          ),
          "",
        ],
        "#E8F4FD",
      ),
    );
  });

// 📊 Demo command
program
  .command("demo")
  .description("🎮 Run the Aero interface demo to see glassy effects")
  .action(async () => {
    console.log(aeroBanner);
    console.log(
      chalk.hex("#00A4CC")("🌊 Launching Frutiger Aero demo system... 🌊"),
    );
    console.log("");

    runSimpleAeroDemo();
  });

// 🌅 Status command
program
  .command("status")
  .description("📊 Display Aero system status")
  .action(() => {
    console.log(aeroBanner);

    console.log(
      createGlassPanel(
        "📊 Frutiger Aero Status",
        [
          "",
          chalk.hex("#00A4CC")("🌊 AERO MODE: ENGAGED"),
          chalk.hex("#4A90E2")("🪟 GLASS EFFECTS: ENABLED"),
          chalk.hex("#FF8C00")("✨ GRADIENTS: OPTIMISTIC"),
          chalk.hex("#00C851")("📎 CLIPPY MOOD: GLASSY & HELPFUL"),
          chalk.hex("#4A90E2")("🌅 AESTHETIC: FRUTIGER AERO"),
          chalk.hex("#00A4CC")("💫 SYSTEM: OPERATIONAL"),
          "",
        ],
        "#E8F4FD",
      ),
    );

    console.log("");
    console.log(
      createGlassPanel(
        "🎨 Available Colors",
        [
          "",
          chalk.hex("#F0F8FF")("█ Glass Blue (#F0F8FF)"),
          chalk.hex("#E8F4FD")("█ Sky Blue (#E8F4FD)"),
          chalk.hex("#00A4CC")("█ Windows Teal (#00A4CC)"),
          chalk.hex("#4A90E2")("█ Windows Blue (#4A90E2)"),
          chalk.hex("#FF8C00")("█ Windows Orange (#FF8C00)"),
          chalk.hex("#00C851")("█ Success Green (#00C851)"),
          "",
        ],
        "#F0F8FF",
      ),
    );
  });

// 🎯 Themes command
program
  .command("themes")
  .description("🎨 Available Frutiger Aero themes")
  .action(() => {
    console.log(aeroBanner);

    console.log(
      createGlassPanel(
        "🎨 Available Themes",
        [
          "",
          chalk.hex("#00A4CC")("1. default - Classic Windows Vista blue glass"),
          chalk.hex("#4A90E2")("2. ocean - Deep ocean glass effects"),
          chalk.hex("#FF8C00")("3. sunset - Warm sunset gradients"),
          chalk.hex("#00C851")("4. minimal - Subtle minimal glass"),
          "",
          chalk.hex("#FF8C00")(
            "🌊 Use --theme <name> to select your preferred theme!",
          ),
          "",
        ],
        "#E8F4FD",
      ),
    );
  });

// 🌅 Parse command line arguments
program.parse();

// 📎 Handle no command case
if (!process.argv.slice(2).length) {
  console.log(aeroBanner);
  console.log(welcomeMessage);
  console.log("");
  console.log(
    createGlassPanel(
      "📊 Available Commands",
      [
        "",
        chalk.hex("#00A4CC")("help      - Show this help message"),
        chalk.hex("#4A90E2")("demo      - Run Aero glassy demo"),
        chalk.hex("#FF8C00")("themes    - View available themes"),
        chalk.hex("#00C851")("status    - Show glassy system status"),
        "",
      ],
      "#E8F4FD",
    ),
  );

  console.log("");
  console.log(
    chalk.hex("#4A90E2")("📎 For more options, run: clippy-aero --help"),
  );
  console.log(
    chalk.hex("#FF8C00")(
      '🌅 Or just run "clippy-aero demo" to see the beauty!',
    ),
  );
  console.log("");
}
