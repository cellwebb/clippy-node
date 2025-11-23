import { Command } from 'commander';
import chalk from 'chalk';
import { AIAgent, AgentConfig } from '../../core/ai-agent';
import { ConfigManager } from '../../core/config';

export const generateCommand = new Command('generate')
  .description('Generate code templates, boilerplate, or scaffolding')
  .alias('gen')
  .argument('[prompt]', 'What to generate (e.g., "React component", "API endpoint", "test file")')
  .option('-f, --file <path>', 'Output file path')
  .option('-t, --template <name>', 'Template to use')
  .option('-o, --output <dir>', 'Output directory')
  .option('--force', 'Overwrite existing files')
  .option('-m, --model <model>', 'AI model to use')
  .action(async (prompt: string | undefined, options) => {
    try {
      console.log(chalk.blue('📎 AI Code Generator'));
      
      if (!prompt) {
        console.log(chalk.yellow('\nUsage examples:'));
        console.log('  ai-coder generate "React component for a user profile"');
        console.log('  ai-coder generate "Express.js API endpoint for users" --file ./api/users.js');
        console.log('  ai-coder generate "Unit tests for authentication service" --file ./tests/auth.test.js');
        console.log('  ai-coder generate "TypeScript interface definitions" --file ./types/index.ts');
        return;
      }

      console.log(chalk.gray(`\n🤖 Generating: ${prompt}`));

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

      // Execute generation
      console.log(chalk.gray('✍️  AI is working...'));
      const result = await agent.generateCode(prompt, {
        outputPath: options.file,
        outputDir: options.output,
        template: options.template,
        force: options.force
      });

      console.log(chalk.green('\n✅ Generation complete!'));
      console.log(chalk.white(result));

      // Show tool statistics
      const stats = await agent.getToolStats();
      console.log(chalk.gray(`\n📊 Used ${stats.enabled} tools, ${stats.total} registered`));

    } catch (error) {
      console.error(chalk.red('❌ Generation failed:'), error instanceof Error ? error.message : String(error));
      if (process.env.AI_CODING_AGENT_LOG_LEVEL === 'debug') {
        console.error(error);
      }
      process.exit(1);
    }
  });