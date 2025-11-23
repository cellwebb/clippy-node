import { Command } from 'commander';
import chalk from 'chalk';
import { AIAgent, AgentConfig } from '../../core/ai-agent';
import { ConfigManager } from '../../core/config';

export const refactorCommand = new Command('refactor')
  .description('Refactor and improve code quality')
  .alias('ref')
  .argument('[prompt]', 'What to refactor (e.g., "improve performance", "add error handling", "update to modern syntax")')
  .option('-f, --file <path>', 'Specific file to refactor')
  .option('-d, --directory <path>', 'Directory to refactor')
  .option('-r, --recursive', 'Process directories recursively', false)
  .option('-o, --output <path>', 'Output file for refactored code')
  .option('--dry-run', 'Show what would be changed without making changes', false)
  .option('--backup', 'Create backup files before changes', false)
  .option('-m, --model <model>', 'AI model to use')
  .action(async (prompt: string | undefined, options) => {
    try {
      console.log(chalk.blue('📎 AI Code Refactorer'));
      
      if (!prompt) {
        console.log(chalk.yellow('\nUsage examples:'));
        console.log('  ai-coder refactor "improve performance and add error handling" --file ./src/api.js');
        console.log('  ai-coder refactor "convert to modern ES6+ syntax" --directory ./src --recursive');
        console.log('  ai-coder refactor "add TypeScript types" --file ./app.js --output ./app.ts');
        console.log('  ai-coder refactor "optimize database queries" --directory ./models --dry-run');
        return;
      }

      console.log(chalk.gray(`\n🔧 Refactoring: ${prompt}`));

      // Initialize configuration manager
      const configManager = new ConfigManager();
      const configResult = await configManager.getApiConfig();

      if (!configResult.success) {
        console.error(chalk.red('❌ Configuration error:'));
        console.error(chalk.red(configResult.error.message));
        console.log(chalk.cyan('\n💡 Tip: Set OPENAI_API_KEY environment variable'));
        return;
      }

      // Create AI agent
      const agentConfig: AgentConfig = {
        ...configResult.data,
        model: options.model || configResult.data.model
      };

      const agent = new AIAgent(agentConfig, {
        cwd: process.cwd(),
        enableFileTools: true,
        enableSearchTools: true
      });

      // Test connection
      console.log(chalk.gray('🔌 Testing AI connection...'));
      const connected = await agent.testConnection();
      if (!connected) {
        console.error(chalk.red('❌ Failed to connect to AI service'));
        return;
      }

      // Build refactoring context
      const refactorContext = {
        targetFile: options.file,
        targetDirectory: options.directory,
        recursive: options.recursive,
        outputPath: options.output,
        dryRun: options.dryRun,
        createBackup: options.backup
      };

      // Execute refactoring
      console.log(chalk.gray('🛠️  AI is refactoring your code...'));
      if (options.dryRun) {
        console.log(chalk.yellow('🔍 Running in dry-run mode - no files will be modified'));
      }

      const result = await agent.refactorCode(prompt, refactorContext);

      console.log(chalk.green('\n✅ Refactoring complete!'));
      console.log(chalk.white(result));

      // Show tool statistics
      const stats = await agent.getToolStats();
      console.log(chalk.gray(`\n📊 Used ${stats.enabled} tools, ${stats.total} registered`));

    } catch (error) {
      console.error(chalk.red('❌ Refactoring failed:'), error instanceof Error ? error.message : String(error));
      if (process.env.AI_CODING_AGENT_LOG_LEVEL === 'debug') {
        console.error(error);
      }
      process.exit(1);
    }
  });