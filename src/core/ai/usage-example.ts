import { OpenAIClient } from './api-client';
import { ToolDefinition } from './types';

/**
 * Example usage of the OpenAI API client
 */
async function exampleUsage() {
  // Initialize the client
  const client = new OpenAIClient({
    apiKey: process.env.OPENAI_API_KEY || 'your-api-key-here',
    model: 'gpt-3.5-turbo',
    timeout: 30000,
  });

  // Test connection
  const isConnected = await client.testConnection();
  console.log('Connection test:', isConnected);

  // Get available models
  const models = await client.getModels();
  console.log('Available models:', models);

  // Example with tools
  const weatherTool: ToolDefinition = {
    name: 'get_weather',
    description: 'Get the current weather for a location',
    parameters: {
      type: 'object',
      properties: {
        location: {
          type: 'string',
          description: 'The city and state, e.g. San Francisco, CA',
        },
        units: {
          type: 'string',
          description: 'Temperature units',
          enum: ['celsius', 'fahrenheit'],
        },
      },
      required: ['location'],
    },
  };

  // Make a completion request
  try {
    const response = await client.completion({
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that can check weather information.',
        },
        {
          role: 'user',
          content: 'What is the weather like in New York?',
        },
      ],
      tools: [weatherTool],
      temperature: 0.7,
      maxTokens: 1000,
    });

    console.log('Response:', response.content);
    console.log('Tool calls:', response.toolCalls);
    console.log('Token usage:', response.usage);
  } catch (error) {
    console.error('Error making request:', error);
  }

  // Example streaming
  console.log('\n--- Streaming Example ---');
  try {
    for await (const chunk of client.streamCompletion({
      messages: [
        {
          role: 'user',
          content: 'Write a short poem about programming',
        },
      ],
    })) {
      if (chunk.content) {
        process.stdout.write(chunk.content);
      }
    }
    console.log('\nStreaming completed');
  } catch (error) {
    console.error('Streaming error:', error);
  }
}

/**
 * Example of handling tool calls
 */
async function handleToolCalls() {
  const client = new OpenAIClient({
    apiKey: process.env.OPENAI_API_KEY || 'your-api-key-here',
  });

  // Mock weather function
  async function getWeather(location: string, units = 'celsius') {
    // This would be your actual weather API call
    return {
      temperature: units === 'celsius' ? 22 : 72,
      condition: 'sunny',
      location,
      units,
    };
  }

  const conversation = [
    {
      role: 'system' as const,
      content: 'You are a helpful assistant.',
    },
    {
      role: 'user' as const,
      content: 'What is the weather like in London?',
    },
  ];

  const weatherTool: ToolDefinition = {
    name: 'get_weather',
    description: 'Get current weather information',
    parameters: {
      type: 'object',
      properties: {
        location: { type: 'string', description: 'City name' },
        units: { type: 'string', description: 'Temperature units', enum: ['celsius', 'fahrenheit'] },
      },
      required: ['location'],
    },
  };

  try {
    // First request - should trigger tool call
    const response1 = await client.completion({
      messages: conversation,
      tools: [weatherTool],
    });

    console.log('First response:', response1.content);

    // If there are tool calls, execute them
    if (response1.toolCalls.length > 0) {
      conversation.push({
        role: 'assistant' as const,
        content: response1.content,
      });

      for (const toolCall of response1.toolCalls) {
        const args = JSON.parse(toolCall.arguments);
        
        if (toolCall.name === 'get_weather') {
          const weatherResult = await getWeather(args.location, args.units);
          
          conversation.push({
            role: 'tool' as const,
            content: JSON.stringify(weatherResult),
            toolName: toolCall.name,
            toolCallId: toolCall.id,
          });
        }
      }

      // Second request - with tool results
      const response2 = await client.completion({
        messages: conversation,
        tools: [weatherTool],
      });

      console.log('Final response:', response2.content);
    }
  } catch (error) {
    console.error('Error in tool flow:', error);
  }
}

// Export examples
export { exampleUsage, handleToolCalls };