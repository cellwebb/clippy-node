import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import { ConfigManager } from '../../core/config';

export const configCommand = new Command('config')
  .description('Configure AI coding agent settings')
  .alias('cfg')
  .option('-s, --show', 'Show current configuration')
  .option('-p, --provider <provider>', 'Set API provider (openai, anthropic)')
  .option('-k, --api-key <key>', 'Set API key')
  .option('-m, --model <model>', 'Set default model')
  .option('--init', 'Initialize configuration')
  .action(async (options) => {
    try {
      const configManager = new ConfigManager();

      if (options.init) {
        await initializeConfig(configManager);
        return;
      }

      if (options.show) {
        await showConfiguration(configManager);
        return;
      }

      if (options.provider || options.apiKey || options.model) {
        await saveConfiguration(configManager, options);
        return;
      }

      // Interactive configuration
      await interactiveSetup(configManager);

    } catch (error) {
      console.error(chalk.red('❌ Configuration failed:'), error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

/**
 * Initialize configuration with defaults
 */
async function initializeConfig(configManager: ConfigManager) {
  console.log(chalk.blue('📎 Initializing AI Coding Agent configuration...'));
  
  const result = await configManager.initialize();
  
  if (result.success) {
    console.log(chalk.green('✅ Configuration initialized successfully!'));
    console.log(chalk.gray(`Config file: ${configManager.getConfigPath()}`));
    
    console.log(chalk.cyan('\n💡 Next steps:'));
    console.log('1. Set your API key: ai-coder config --api-key YOUR_API_KEY');
    console.log('2. Or run interactive setup: ai-coder config');
    console.log('3. Set environment variable: export OPENAI_API_KEY=your_key');
  } else {
    console.error(chalk.red('❌ Failed to initialize configuration'));
    console.error(chalk.red(result.error!.message));
  }
}

/**
 * Show current configuration
 */
async function showConfiguration(configManager: ConfigManager) {
  console.log(chalk.blue('📎 Current Configuration:'));
  
  const summaryResult = await configManager.getConfigSummary();
  
  if (summaryResult.success) {
    console.log(chalk.white(summaryResult.data));
  } else {
    console.error(chalk.red('❌ Failed to get configuration:'));
    console.error(chalk.red(summaryResult.error!.message));
  }
}

/**
 * Save configuration from command line options
 */
async function saveConfiguration(configManager: ConfigManager, options: any) {
  console.log(chalk.blue('📎 Saving configuration...'));

  if (options.apiKey) {
    const provider = options.provider || 'openai';
    
    if (!configManager.validateApiKey(provider, options.apiKey)) {
      console.error(chalk.red(`❌ Invalid API key format for ${provider}`));
      return;
    }

    const result = await configManager.saveConfig(provider, {
      apiKey: options.apiKey,
      model: options.model
    });

    if (result.success) {
      console.log(chalk.green(`✅ ${provider} configuration saved!`));
    } else {
      console.error(chalk.red('❌ Failed to save configuration'));
      console.error(chalk.red(result.error!.message));
    }
  } else {
    console.error(chalk.red('❌ API key is required when setting configuration'));
  }
}

/**
 * Interactive configuration setup
 */
async function interactiveSetup(configManager: ConfigManager) {
  console.log(chalk.blue('📎 AI Coding Agent Setup'));
  console.log(chalk.gray('Let\'s configure your AI coding assistant!\n'));

  // Initialize config first
  await configManager.initialize();

  // Provider selection
  const { provider } = await inquirer.prompt([
    {
      type: 'list',
      name: 'provider',
      message: 'Which AI provider do you want to use?',
      choices: [
        { name: 'OpenAI (GPT-3.5, GPT-4)', value: 'openai' },
        { name: 'Anthropic (Claude)', value: 'anthropic' }
      ],
      default: 'openai'
    }
  ]);

  // API key input
  const { apiKey } = await inquirer.prompt([
    {
      type: 'password',
      name: 'apiKey',
      message: `Enter your ${provider} API key:`,
      validate: (input: string) => {
        if (!input || input.length < 10) {
          return 'Please enter a valid API key';
        }
        if (!configManager.validateApiKey(provider, input)) {
          return 'Invalid API key format for this provider';
        }
        return true;
      }
    }
  ]);

  // Model selection
  const models = provider === 'openai' 
    ? ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo']
    : ['claude-3-sonnet-20240229', 'claude-3-haiku-20240307'];

  const { model } = await inquirer.prompt([
    {
      type: 'list',
      name: 'model',
      message: 'Select model:',
      choices: models,
      default: models[0]
    }
  ]);

  // Global settings
  const { enableTelemetry, colorful, verbose } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'enableTelemetry',
      message: 'Enable usage telemetry (helps improve the tool)?',
      default: false
    },
    {
      type: 'confirm',
      name: 'colorful',
      message: 'Enable colorful output?',
      default: true
    },
    {
      type: 'list',
      name: 'logLevel',
      message: 'Log level:',
      choices: ['debug', 'info', 'warn', 'error'],
      default: 'info'
    }
  ]);

  // Save provider config
  const providerResult = await configManager.saveConfig(provider, {
    apiKey,
    model
  });

  if (!providerResult.success) {
    console.error(chalk.red('❌ Failed to save provider configuration'));
    console.error(chalk.red(providerResult.error!.message));
    return;
  }

  // Save global config
  const globalResult = await configManager.saveGlobalConfig({
    defaultProvider: provider as any,
    enableTelemetry,
    ui: {
      colorful,
      verbose,
      showProgress: true
    }
  });

  if (!globalResult.success) {
    console.error(chalk.red('❌ Failed to save global configuration'));
    console.error(chalk.red(globalResult.error!.message));
    return;
  }

  console.log(chalk.green('\n✅ Configuration saved successfully!'));
  
  // Test the connection
  console.log(chalk.gray('\n🔌 Testing connection...'));
  
  // Create a test agent to validate the config
  const { AIAgent } = await import('../../core/ai-agent');
  const agent = new AIAgent({ apiKey, model });
  
  const connected = await agent.testConnection();
  
  if (connected) {
    console.log(chalk.green('🎉 Connection successful! You\'re all set to use AI coding agent.'));
    
    console.log(chalk.cyan('\n💡 Try these commands:'));
    console.log('  ai-coder generate "React component for user profile"');
    console.log('  ai-coder analyze "security issues" --file ./src/auth.js');
    console.log('  ai-coder refactor "improve performance" --directory ./src');
    console.log('  ai-coder docs "API documentation" --input ./src --output ./docs/api.md');
  } else {
    console.error(chalk.red('❌ Connection test failed. Please check your API key and network connection.'));
  }
}