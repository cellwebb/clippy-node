import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import readline from 'readline';
import { AIAgent, AgentConfig } from '../../core/ai-agent';
import { ConfigManager } from '../../core/config';

export const chatCommand = new Command('chat')
  .description('Interactive chat with the AI coding assistant')
  .alias('c')
  .option('-m, --model <model>', 'AI model to use')
  .option('--no-tools', 'Disable tool usage (chat only)')
  .option('--context <strategy>', 'Include project context (quick, standard, deep)', 'standard')
  .action(async (options) => {
    try {
      console.log(chalk.blue('📎 AI Coding Agent Chat'));
      console.log(chalk.gray('Type "exit" to quit, "help" for commands\n'));

      // Initialize configuration manager
      const configManager = new ConfigManager();
      const configResult = await configManager.getApiConfig();

      if (!configResult.success) {
        console.error(chalk.red('❌ Configuration error:'));
        console.error(chalk.red(configResult.error.message));
        console.log(chalk.cyan('\n💡 Tip: Set OPENAI_API_KEY environment variable or run: ai-coder config'));
        return;
      }

      // Create AI agent
      const agentConfig: AgentConfig = {
        ...configResult.data,
        model: options.model || configResult.data.model
      };

      const contextStrategy = options.context === 'quick' ? 'quick' : 
                           options.context === 'deep' ? 'deep' : 'standard';

      const agent = new AIAgent(agentConfig, {
        cwd: process.cwd(),
        enableFileTools: !options.noTools,
        enableSearchTools: !options.noTools,
        enableContextTools: !options.noTools,
        contextStrategy: contextStrategy as any
      });

      // Test connection
      console.log(chalk.gray('🔌 Connecting to AI service...'));
      const connected = await agent.testConnection();
      if (!connected) {
        console.error(chalk.red('❌ Failed to connect to AI service'));
        return;
      }

      console.log(chalk.green('✅ Connected! Ready to chat.\n'));

      // Start interactive chat loop
      await startChatLoop(agent);

    } catch (error) {
      console.error(chalk.red('❌ Chat failed:'), error instanceof Error ? error.message : String(error));
      if (process.env.AI_CODING_AGENT_LOG_LEVEL === 'debug') {
        console.error(error);
      }
      process.exit(1);
    }
  });

/**
 * Interactive chat loop
 */
async function startChatLoop(agent: AIAgent): Promise<void> {
  // Create readline interface for input
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: chalk.cyan('🤖 Chat: ')
  });

  const contextInfo = '';
  
  // Show session info
  const toolCount = await getToolCount(agent);
  console.log(chalk.gray(`📊 Session: AI assistant with ${toolCount} tools available`));
  console.log(chalk.gray(`📂 Working directory: ${process.cwd()}\n`));

  rl.prompt();

  rl.on('line', async (input) => {
    const trimmedInput = input.trim();

    // Handle special commands
    if (trimmedInput.toLowerCase() === 'exit' || trimmedInput.toLowerCase() === 'quit') {
      console.log(chalk.yellow('👋 Goodbye!'));
      rl.close();
      return;
    }

    if (trimmedInput.toLowerCase() === 'help') {
      showHelp();
      rl.prompt();
      return;
    }

    if (trimmedInput.toLowerCase() === 'tools') {
      await showToolInfo(agent);
      rl.prompt();
      return;
    }

    if (trimmedInput.toLowerCase() === 'context') {
      await showProjectContext(agent);
      rl.prompt();
      return;
    }

    if (trimmedInput === '') {
      rl.prompt();
      return;
    }

    try {
      // Send message to AI
      console.log(chalk.gray('🤔 AI is thinking...'));
      const response = await agent.executePrompt(trimmedInput, {
        sessionId: 'chat-session',
        timestamp: new Date().toISOString(),
        environment: 'cli-chat'
      });

      // Display response
      console.log(chalk.green('\n🤖 AI: ') + chalk.white(response));
      console.log(); // Add spacing

    } catch (error) {
      console.error(chalk.red('❌ Error: '), error instanceof Error ? error.message : String(error));
    }

    rl.prompt();
  });

  rl.on('close', () => {
    console.log('\n📎 Chat session ended');
    process.exit(0);
  });
}

/**
 * Show help information
 */
function showHelp(): void {
  console.log(chalk.cyan('\n📚 Available Commands:'));
  console.log(chalk.white('  help     - Show this help message'));
  console.log(chalk.white('  tools    - Show available AI tools'));
  console.log(chalk.white('  context  - Analyze current project context'));
  console.log(chalk.white('  exit     - Exit the chat'));
  console.log(chalk.gray('\n📝 You can ask me to:'));
  console.log(chalk.gray('  • Generate code (React components, API endpoints, etc.)'));
  console.log(chalk.gray('  • Analyze code for issues and improvements'));
  console.log(chalk.gray('  • Refactor and optimize existing code'));
  console.log(chalk.gray('  • Generate documentation'));
  console.log(chalk.gray('  • Explain code and concepts'));
  console.log(chalk.gray('  • Help with debugging and problem-solving\n'));
}

/**
 * Show tool information
 */
async function showToolInfo(agent: AIAgent): Promise<void> {
  const stats = await agent.getToolStats();
  
  console.log(chalk.cyan('\n🛠️  Available Tools:'));
  console.log(chalk.white(`  Total: ${stats.total} tools`));
  console.log(chalk.white(`  Enabled: ${stats.enabled} tools`));
  console.log(chalk.gray('\n📋 Tool Categories:'));
  
  const categories = Object.keys(stats.byCategory);
  for (const category of categories) {
    console.log(chalk.gray(`  • ${category}: ${stats.byCategory[category]} tools`));
  }
  
  if (stats.mostUsed.length > 0) {
    console.log(chalk.gray('\n🔥 Most Used Tools:'));
    for (const tool of stats.mostUsed.slice(0, 3)) {
      console.log(chalk.gray(`  • ${tool.name} (${tool.usageCount} uses)`));
    }
  }
  
  console.log(chalk.gray('\n✨ Tools allow me to read/write files, search code, and analyze projects!\n'));
}

/**
 * Show project context
 */
async function showProjectContext(agent: AIAgent): Promise<void> {
  console.log(chalk.cyan('\n📂 Project Context:'));
  console.log(chalk.gray(`Current directory: ${process.cwd()}`));
  
  // Try to provide some context without making an API call
  const fs = require('fs-extra');
  const path = require('path');
  
  try {
    // Check for package.json
    if (await fs.pathExists('package.json')) {
      const packageJson = await fs.readJson('package.json');
      console.log(chalk.white(`Project: ${packageJson.name || 'Unknown'}`));
      console.log(chalk.white(`Framework: Node.js`));
      if (packageJson.dependencies) {
        const deps = Object.keys(packageJson.dependencies).slice(0, 5);
        console.log(chalk.gray(`Dependencies: ${deps.join(', ')}${Object.keys(packageJson.dependencies).length > 5 ? '...' : ''}`));
      }
    }
    
    // Check for other common files
    const commonFiles = ['README.md', 'src/', 'dist/', 'node_modules/'];
    for (const file of commonFiles) {
      if (await fs.pathExists(file)) {
        console.log(chalk.gray(`Found: ${file}`));
      }
    }
    
    console.log(chalk.gray('\n💡 Ask me to analyze this project with: "Analyze the project structure"'));
    
  } catch (error) {
    console.log(chalk.gray('Unable to read project context'));
  }
  
  console.log();
}

/**
 * Get tool count from agent
 */
async function getToolCount(agent: AIAgent): Promise<number> {
  try {
    const stats = await agent.getToolStats();
    return stats.enabled;
  } catch (error) {
    return 0;
  }
}