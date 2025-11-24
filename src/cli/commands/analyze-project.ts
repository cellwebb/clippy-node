import { Command } from 'commander';
import chalk from 'chalk';
import { AIAgent, AgentConfig } from '../../core/ai-agent';
import { ConfigManager } from '../../core/config';

export const analyzeProjectCommand = new Command('analyze-project')
  .description('Analyze project structure, dependencies, and provide intelligent insights')
  .alias('proj')
  .argument('[strategy]', 'Analysis strategy: quick, standard, or deep', 'standard')
  .option('-f, --format <format>', 'Output format (json, table, summary)', 'summary')  
  .option('-o, --output <path>', 'Output file for analysis results')
  .option('--max-files <number>', 'Maximum files to analyze', '1000')
  .option('--recommendations', 'Include AI recommendations', false)
  .option('-m, --model <model>', 'AI model to use')
  .action(async (strategy: string, options) => {
    try {
      console.log(chalk.blue('📎 AI Project Analyzer'));
      
      console.log(chalk.gray(`\n🔍 Analyzing with ${strategy} strategy...`));

      // Initialize configuration manager
      const configManager = new ConfigManager();
      const configResult = await configManager.getApiConfig();

      if (!configResult.success) {
        console.error(chalk.red('❌ Configuration error:'));
        console.error(chalk.red(configResult.error.message));
        console.log(chalk.cyan('\n💡 Tip: Set OPENAI_API_KEY environment variable'));
        return;
      }

      // Create AI agent with context tools enabled
      const agentConfig: AgentConfig = {
        ...configResult.data,
        model: options.model || configResult.data.model
      };

      const agent = new AIAgent(agentConfig, {
        cwd: process.cwd(),
        enableFileTools: true,
        enableSearchTools: true,
        enableContextTools: true,
        contextStrategy: strategy as any
      });

      // Test connection
      console.log(chalk.gray('🔌 Testing AI connection...'));
      const connected = await agent.testConnection();
      if (!connected) {
        console.error(chalk.red('❌ Failed to connect to AI service'));
        return;
      }

      // Build the analysis prompt
      let prompt = `Please analyze this project comprehensively using the analyze_project tool with the "${strategy}" strategy.`;

      if (options.maxFiles && options.maxFiles !== '1000') {
        prompt += ` Limit analysis to ${options.maxFiles} files.`;
      }

      if (options.recommendations) {
        prompt += ` After analysis, use the get_recommendations tool to provide improvement suggestions.`;
      }

      // Execute analysis
      console.log(chalk.gray('🚀 AI is analyzing your project...'));
      const result = await agent.executePrompt(prompt, {
        operation: 'project_analysis',
        strategy,
        maxFiles: parseInt(options.max_files)
      });

      console.log(chalk.green('\n✅ Project analysis complete!'));
      console.log(chalk.white(result));

      // Save to output file if specified
      if (options.output) {
        const fs = require('fs-extra');
        await fs.writeFile(options.output, result, 'utf-8');
        console.log(chalk.cyan(`\n💾 Analysis saved to: ${options.output}`));
      }

      // Show tool statistics
      const stats = await agent.getToolStats();
      console.log(chalk.gray(`\n📊 Used ${stats.enabled} tools, ${stats.total} registered`));

    } catch (error) {
      console.error(chalk.red('❌ Project analysis failed:'), error instanceof Error ? error.message : String(error));
      if (process.env.AI_CODING_AGENT_LOG_LEVEL === 'debug') {
        console.error(error);
      }
      process.exit(1);
    }
  });