import { Command } from 'commander';
import chalk from 'chalk';
import { AIAgent, AgentConfig } from '../../core/ai-agent';
import { ConfigManager } from '../../core/config';

export const askCommand = new Command('ask')
  .description('Ask a quick question to the AI assistant')
  .alias('q')
  .argument('[question]', 'Question to ask the AI')
  .option('-m, --model <model>', 'AI model to use')
  .option('--no-tools', 'Disable tool usage')
  .option('--context <strategy>', 'Include project context', 'quick')
  .option('-f, --file <path>', 'Save response to file')
  .action(async (question: string | undefined, options) => {
    try {
      if (!question) {
        console.log(chalk.blue('📎 AI Assistant - Quick Questions'));
        console.log(chalk.yellow('\nExamples:'));
        console.log('  ai-coder ask "What is the difference between let and const in JavaScript?"');
        console.log('  ai-coder ask "How do I debug a memory leak in Node.js?" --context standard');
        console.log('  ai-coder ask "Explain React hooks" --file react-hooks-explanation.md');
        return;
      }

      console.log(chalk.blue('📎 AI Assistant'));
      console.log(chalk.gray(`Question: ${question}\n`));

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

      const contextStrategy = options.context;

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

      // Send question to AI
      console.log(chalk.gray('🤔 AI is thinking...'));
      const response = await agent.executePrompt(question, {
        operation: 'quick_question',
        timestamp: new Date().toISOString(),
        environment: 'cli-ask'
      });

      // Display response
      console.log(chalk.green('\n🤖 AI Response:'));
      console.log(chalk.white(response));

      // Save to file if requested
      if (options.file) {
        const fs = require('fs-extra');
        await fs.writeFile(options.file, response, 'utf-8');
        console.log(chalk.cyan(`\n💾 Response saved to: ${options.file}`));
      }

    } catch (error) {
      console.error(chalk.red('❌ Question failed:'), error instanceof Error ? error.message : String(error));
      if (process.env.AI_CODING_AGENT_LOG_LEVEL === 'debug') {
        console.error(error);
      }
      process.exit(1);
    }
  });