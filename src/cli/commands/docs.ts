import { Command } from 'commander';
import chalk from 'chalk';
import { AIAgent, AgentConfig } from '../../core/ai-agent';
import { ConfigManager } from '../../core/config';

export const docsCommand = new Command('docs')
  .description('Generate and manage documentation')
  .alias('doc')
  .argument('[prompt]', 'Documentation to generate (e.g., "API docs", "README", "user guide")')
  .option('-i, --input <path>', 'Input directory or file')
  .option('-o, --output <path>', 'Output directory or file')
  .option('-f, --format <format>', 'Output format (markdown, html, pdf)', 'markdown')
  .option('-t, --type <type>', 'Documentation type (api, readme, guide, reference)')
  .option('--include-examples', 'Include code examples', false)
  .option('--include-diagrams', 'Include diagrams', false)
  .option('-m, --model <model>', 'AI model to use')
  .action(async (prompt: string | undefined, options) => {
    try {
      console.log(chalk.blue('📎 AI Documentation Generator'));
      
      if (!prompt) {
        console.log(chalk.yellow('\nUsage examples:'));
        console.log('  ai-coder docs "API documentation" --input ./src --output ./docs/api.md');
        console.log('  ai-coder docs "README for this project" --output ./README.md --include-examples');
        console.log('  ai-coder docs "User guide for authentication" --type guide --input ./src/auth --output ./docs/guide.md');
        console.log('  ai-coder docs "Technical documentation" --input ./src --type reference --include-diagrams');
        return;
      }

      console.log(chalk.gray(`\n📚 Generating docs: ${prompt}`));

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

      // Build documentation context
      const docsContext = {
        inputPath: options.input,
        outputPath: options.output,
        format: options.format,
        type: options.type,
        includeExamples: options.includeExamples,
        includeDiagrams: options.includeDiagrams
      };

      // Execute documentation generation
      console.log(chalk.gray('📝 AI is generating documentation...'));
      const result = await agent.generateDocs(prompt, docsContext);

      console.log(chalk.green('\n✅ Documentation generated!'));
      console.log(chalk.white(result));

      // Save to output file if specified
      if (options.output) {
        const fs = require('fs-extra');
        await fs.writeFile(options.output, result, 'utf-8');
        console.log(chalk.cyan(`\n💾 Documentation saved to: ${options.output}`));
      }

      // Show tool statistics
      const stats = await agent.getToolStats();
      console.log(chalk.gray(`\n📊 Used ${stats.enabled} tools, ${stats.total} registered`));

    } catch (error) {
      console.error(chalk.red('❌ Documentation generation failed:'), error instanceof Error ? error.message : String(error));
      if (process.env.AI_CODING_AGENT_LOG_LEVEL === 'debug') {
        console.error(error);
      }
      process.exit(1);
    }
  });