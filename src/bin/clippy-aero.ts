#!/usr/bin/env node

/**
 * 🌊 Clippy Aero - Frutiger Aero Terminal Interface
 *
 * Experience the glassy optimism of Windows Vista/7 era
 * combined with Clippy's helpful AI assistance!
 */

import { Command } from "commander";
import chalk from "chalk";
import { ClippyConfig } from "../types/clippy-chat";
import { runSimpleAeroDemo } from "../ui/aero/simple-aero-demo";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

const program = new Command();

// 🌊 Frutiger Aero ASCII Banner
const aeroBanner = `
${chalk.hex("#F0F8FF")("╔══════════════════════════════════════════════════════════════╗")}
${chalk.hex("#4A90E2")("║")} ${chalk.hex("#B8D4E3")("🌊 CLIPPY AERO - FUTURE IS OPTIMISTIC 🌊")} ${chalk.hex("#4A90E2")("║")}
${chalk.hex("#00A4CC")("╠══════════════════════════════════════════════════════════════╣")}
${chalk.hex("#E8F4FD")("║")} ${chalk.hex("#FF8C00")("Experience the glassy elegance of Frutiger Aero")} ${chalk.hex("#E8F4FD")("║")}
${chalk.hex("#B8D4E3")("╚══════════════════════════════════════════════════════════════╝")}
${chalk.hex("#4A90E2")("    ✨ Glass panels • Smooth gradients • Optimistic design ✨")}
${chalk.hex("#00A4CC")("    📎 Professional AI assistant with Windows Vista aesthetic 📎")}
${chalk.hex("#F0F8FF")("    🌅 Your coding journey has never looked so beautiful! 🌅")}
`;

// 📎 Welcome message
const welcomeMessage = `
${chalk.hex("#4A90E2")("📎 Welcome to the future! I'm Clippy with a stunning Frutiger Aero interface! 📎")}

${chalk.hex("#00A4CC")("🌊 Let's ride the glassy waves of professional assistance together! 🌊")}

${chalk.hex("#FF8C00")("✨ Experience the optimism and clarity of modern terminal design! ✨")}
`;

function createAeroConfig(): ClippyConfig {
  return {
    _provider: "openai",
    apiKey: process.env.OPENAI_API_KEY || "",
    model: "gpt-3.5-turbo",
    maxTokens: 2000,
    temperature: 0.7,
    enthusiasmLevel: "enthusiastic",
    nostalgiaLevel: "modern",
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
    useVaporwave: false, // Aero mode instead
  };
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
  .option("--no-glass", "Disable glass effects (reduces visual appeal)")
  .option("--no-animations", "Disable smooth transitions")
  .option("--theme <theme>", "Choose color theme", "default")
  .action(async (options) => {
    console.log(aeroBanner);
    console.log(welcomeMessage);

    const config = createAeroConfig();

    // Override with command line options
    if (options.key) config.apiKey = options.key;
    if (options.model) config.model = options.model;

    if (!config.apiKey) {
      console.error("");
      console.error(
        chalk.hex("#FF4444")("🚨 AERO ERROR: No API key provided! 🚨"),
      );
      console.error(
        chalk.hex("#00A4CC")(
          "💾 Set OPENAI_API_KEY environment variable or use --key option",
        ),
      );
      console.error(
        chalk.hex("#4A90E2")(
          "🌊 Your glassy coding journey awaits the authentication key... 💫",
        ),
      );
      console.error("");
      process.exit(1);
    }

    try {
      console.log(
        chalk.hex("#00C851")("✨ Initializing glassy interface... ✨"),
      );
      console.log(
        chalk.hex("#00A4CC")("📎 Loading Frutiger Aero components... 📎"),
      );
      console.log(
        chalk.hex("#FF8C00")("🌅 Preparing optimistic experience... 🌅"),
      );
      console.log("");

      // Start the Aero interface
      console.log(
        chalk.hex("#4A90E2")(
          "📎 Aero chat feature coming soon! For now, enjoy the demo:",
        ),
      );
      await runSimpleAeroDemo();
    } catch (error) {
      console.error("");
      console.error(
        chalk.hex("#FF4444")("⚡ Glass interface encountered an issue! ⚡"),
      );
      console.error(
        chalk.hex("#00A4CC")(
          `📁 Error: ${error instanceof Error ? error.message : String(error)}`,
        ),
      );
      console.error(
        chalk.hex("#4A90E2")(
          "🌅 Please check your configuration and try again... 🌅",
        ),
      );
      console.error("");
      process.exit(1);
    }
  });

// 📊 Demo command for Aero interface
program
  .command("demo")
  .description("🎮 Run the Aero interface demo to see glassy effects")
  .action(async () => {
    console.log(aeroBanner);
    console.log(
      chalk.hex("#00A4CC")("🌊 Launching Frutiger Aero demo system... 🌊"),
    );

    const demoConfig = createAeroConfig();
    demoConfig.apiKey = "demo-key"; // Demo mode

    try {
      await runSimpleAeroDemo();
    } catch (error) {
      console.error(chalk.hex("#FF4444")(String(error)));
      process.exit(1);
    }
  });

// 🌅 Status command
program
  .command("status")
  .description("📊 Display Aero system status")
  .action(() => {
    console.log(aeroBanner);

    const status = [
      { item: "🌊 AERO MODE", status: "ENGAGED" },
      { item: "🪟 GLASS EFFECTS", status: "ENABLED" },
      { item: "✨ GRADIENTS", status: "OPTIMISTIC" },
      { item: "📎 CLIPPY MOOD", status: "GLASSY & HELPFUL" },
      { item: "🌅 AESTHETIC", status: "FRUTIGER AERO" },
      { item: "💫 SYSTEM", status: "OPERATIONAL" },
    ];

    console.log(
      chalk.hex("#00A4CC")(
        "    ╔══════════════════════════════════════════════╗",
      ),
    );
    console.log(
      chalk.hex("#4A90E2")(
        "    ║           F R U T I G E R   A E R O   S T A T U S       ║",
      ),
    );
    console.log(
      chalk.hex("#00A4CC")(
        "    ╚══════════════════════════════════════════════╝",
      ),
    );
    console.log("");

    status.forEach(({ item, status }) => {
      console.log(
        chalk.hex("#B8D4E3")(`    ${item}: ${chalk.hex("#00C851")(status)}`),
      );
    });

    console.log("");
    console.log(
      chalk.hex("#FF8C00")(
        "    🌊 All glassy systems are at maximum optimism!",
      ),
    );
    console.log(
      chalk.hex("#F0F8FF")(
        "    📎 Ready for the most beautiful coding experience!",
      ),
    );
    console.log("");
  });

// 🎯 Themes command
program
  .command("themes")
  .description("🎨 Available Frutiger Aero themes")
  .action(() => {
    console.log(aeroBanner);

    const themes = [
      {
        name: "default",
        description: "Classic Windows Vista blue glass",
        colors: "Blue/Teal/Orange",
      },
      {
        name: "ocean",
        description: "Deep ocean glass effects",
        colors: "Teal/Blue/Green",
      },
      {
        name: "sunset",
        description: "Warm sunset gradients",
        colors: "Orange/Pink/Red",
      },
      {
        name: "minimal",
        description: "Subtle minimal glass",
        colors: "Gray/White/Light Blue",
      },
    ];

    console.log(
      chalk.hex("#00A4CC")(
        "    ╔══════════════════════════════════════════════╗",
      ),
    );
    console.log(
      chalk.hex("#4A90E2")(
        "    ║           A V A I L A B L E   T H E M E S           ║",
      ),
    );
    console.log(
      chalk.hex("#00A4CC")(
        "    ╚══════════════════════════════════════════════╝",
      ),
    );
    console.log("");

    themes.forEach((theme, index) => {
      console.log(chalk.hex("#B8D4E3")(`    ${index + 1}. ${theme.name}`));
      console.log(chalk.hex("#F0F8FF")(`       ${theme.description}`));
      console.log(chalk.hex("#00A4CC")(`       Colors: ${theme.colors}`));
      console.log("");
    });

    console.log(
      chalk.hex("#FF8C00")(
        "    🌊 Use --theme <name> to select your preferred theme!",
      ),
    );
    console.log("");
  });

// 🌅 Parse command line arguments
program.parse();

// 📎 Handle no command case
if (!process.argv.slice(2).length) {
  console.log(aeroBanner);
  console.log(welcomeMessage);
  console.log("");
  console.log(chalk.hex("#00A4CC")("📊 Available commands:"));
  console.log(chalk.hex("#B8D4E3")("  help        Show this help message"));
  console.log(
    chalk.hex("#B8D4E3")("  chat        Start Aero chat session (default)"),
  );
  console.log(chalk.hex("#B8D4E3")("  demo        Run Aero glassy demo"));
  console.log(chalk.hex("#B8D4E3")("  themes      View available themes"));
  console.log(chalk.hex("#B8D4E3")("  status      Show glassy system status"));
  console.log("");
  console.log(
    chalk.hex("#4A90E2")("📎 For more options, run: clippy-aero --help"),
  );
  console.log(
    chalk.hex("#FF8C00")(
      "🌅 Or just start chatting and experience the optimism!",
    ),
  );
  console.log("");
}
