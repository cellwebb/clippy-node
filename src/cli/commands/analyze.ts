import { Command } from 'commander';
import chalk from 'chalk';
import { AIAgent, AgentConfig } from '../../core/ai-agent';
import { ConfigManager } from '../../core/config';
import { ContextStrategy } from '../../context/context-builder';

export const analyzeCommand = new Command('analyze')
  .description('Analyze code for issues, complexity, and quality metrics')
  .alias('ana')
  .argument('[prompt]', 'What to analyze (e.g., "security issues", "performance problems", "code quality")')
  .option('-f, --file <path>', 'Specific file to analyze')
  .option('-d, --directory <path>', 'Directory to analyze')
  .option('-r, --recursive', 'Process directories recursively', false)
  .option('-o, --output <path>', 'Output file for analysis results')
  .option('--metrics', 'Include detailed code metrics', false)
  .option('--severity <level>', 'Minimum severity level (low, medium, high, critical)', 'medium')
  .option('-m, --model <model>', 'AI model to use')
  .action(async (prompt: string | undefined, options) => {
    try {
      console.log(chalk.blue('📎 AI Code Analyzer'));
      
      if (!prompt) {
        console.log(chalk.yellow('\nUsage examples:'));
        console.log('  ai-coder analyze "potential security issues" --file ./src/auth.js');
        console.log('  ai-coder analyze "code quality and best practices" --directory ./src --recursive');
        console.log('  ai-coder analyze "performance bottlenecks" --directory ./api --metrics');
        console.log('  ai-coder analyze "refactoring opportunities" --directory ./components --output ./analysis.md');
        return;
      }

      console.log(chalk.gray(`\n🔍 Analyzing: ${prompt}`));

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
        enableSearchTools: true,
        enableContextTools: true,
        contextStrategy: ContextStrategy.STANDARD
      });

      // Test connection
      console.log(chalk.gray('🔌 Testing AI connection...'));
      const connected = await agent.testConnection();
      if (!connected) {
        console.error(chalk.red('❌ Failed to connect to AI service'));
        return;
      }

      // Build analysis context with project insights
      const analysisContext = {
        targetFile: options.file,
        targetDirectory: options.directory,
        recursive: options.recursive,
        includeMetrics: options.metrics,
        severityLevel: options.severity,
        outputPath: options.output,
        useProjectContext: true,
        projectStrategy: ContextStrategy.STANDARD
      };

      // Enhanced analysis prompt
      let enhancedPrompt = prompt;
      if (options.directory || options.file) {
        enhancedPrompt = `First use analyze_project to understand the codebase structure, then: ${prompt}`;
      }

      // Execute analysis
      console.log(chalk.gray('🔬 AI is analyzing your code with project context...'));
      const result = await agent.executePrompt(enhancedPrompt, analysisContext);

      console.log(chalk.green('\n✅ Analysis complete!'));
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
      console.error(chalk.red('❌ Analysis failed:'), error instanceof Error ? error.message : String(error));
      if (process.env.AI_CODING_AGENT_LOG_LEVEL === 'debug') {
        console.error(error);
      }
      process.exit(1);
    }
  });