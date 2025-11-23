# Raw HTTP API Client for OpenAI Integration

This module provides a minimal, dependency-free HTTP client for interacting with OpenAI's API. The implementation follows the BaseApiClient pattern and includes proper error handling, request/response parsing, and tool definition structure.

## Features

- **Zero SDK Dependencies**: Pure HTTP requests using the native Fetch API
- **Complete OpenAI API Support**: Chat completions, streaming, and tool calling
- **TypeScript Types**: Full type safety with comprehensive interfaces
- **Error Handling**: Robust error parsing and handling
- **Timeout Protection**: Configurable request timeouts
- **Tool Integration**: Full support for function calling with proper JSON schema validation

## Architecture

### Core Components

1. **BaseApiClient** (`base-api-client.ts`)
   - Abstract base class defining the interface
   - Common validation and utility methods
   - Timeout handling infrastructure

2. **OpenAIClient** (`api-client.ts`)
   - Concrete implementation for OpenAI API
   - Raw HTTP client with proper headers and error handling
   - Tool format conversion for OpenAI's function calling format

3. **Types** (`types.ts`)
   - Comprehensive TypeScript interfaces
   - Request/response structures
   - Tool definition schemas

## Usage

### Basic Setup

```typescript
import { OpenAIClient } from './api-client';

const client = new OpenAIClient({
  apiKey: process.env.OPENAI_API_KEY,
  model: 'gpt-3.5-turbo',
  timeout: 30000,
});
```

### Simple Chat Completion

```typescript
const response = await client.completion({
  messages: [
    { role: 'user', content: 'Hello, how are you?' }
  ]
});

console.log(response.content);
```

### Using Tools

```typescript
const weatherTool: ToolDefinition = {
  name: 'get_weather',
  description: 'Get current weather for a location',
  parameters: {
    type: 'object',
    properties: {
      location: {
        type: 'string',
        description: 'City and state, e.g. San Francisco, CA'
      },
      units: {
        type: 'string',
        enum: ['celsius', 'fahrenheit']
      }
    },
    required: ['location']
  }
};

const response = await client.completion({
  messages: [
    { role: 'user', content: 'What\'s the weather in Tokyo?' }
  ],
  tools: [weatherTool]
});

// Handle tool calls
if (response.toolCalls.length > 0) {
  for (const toolCall of response.toolCalls) {
    const args = JSON.parse(toolCall.arguments);
    // Execute your tool logic here
    console.log(`Calling ${toolCall.name} with:`, args);
  }
}
```

### Streaming Responses

```typescript
for await (const chunk of client.streamCompletion({
  messages: [
    { role: 'user', content: 'Tell me a story' }
  ]
})) {
  if (chunk.content) {
    process.stdout.write(chunk.content);
  }
}
```

## API Reference

### OpenAIClient Constructor

```typescript
new OpenAIClient(config: {
  apiKey: string;           // OpenAI API key
  model?: string;           // Model to use (default: 'gpt-3.5-turbo')
  baseUrl?: string;         // API base URL (default: 'https://api.openai.com/v1')
  timeout?: number;         // Request timeout in ms (default: 30000)
})
```

### Methods

#### `completion(request: AIRequest): Promise<AIResponse>`
Make a synchronous chat completion request.

#### `streamCompletion(request: AIRequest): AsyncGenerator<Partial<AIResponse>>`
Stream a chat completion response chunk by chunk.

#### `testConnection(): Promise<boolean>`
Test if the API connection is working.

#### `getModels(): Promise<string[]>`
Get list of available GPT models.

### Types

#### AIRequest
```typescript
interface AIRequest {
  messages: AIMessage[];
  temperature?: number;      // 0-2, default: 0.7
  maxTokens?: number;        // Token limit
  tools?: ToolDefinition[];  // Available tools
  toolChoice?: 'auto' | 'none' | { type: 'function'; function: { name: string } };
  stream?: boolean;
}
```

#### AIResponse
```typescript
interface AIResponse {
  id: string;
  content: string;
  toolCalls: ToolCall[];
  usage: TokenUsage;
  finishReason: string;
}
```

#### ToolDefinition
```typescript
interface ToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, {
      type: string;
      description: string;
      enum?: string[];
      required?: boolean;
    }>;
    required: string[];
  };
}
```

## Error Handling

The client automatically handles API errors and provides descriptive error messages:

```typescript
try {
  await client.completion(request);
} catch (error) {
  if (error.message.includes('rate limit')) {
    // Handle rate limiting
  } else if (error.message.includes('authentication')) {
    // Handle auth errors
  }
  console.error('API Error:', error.message);
}
```

## Best Practices

1. **API Keys**: Never expose API keys in client-side code
2. **Timeouts**: Set appropriate timeouts for your use case
3. **Tool Validation**: Always validate tool parameters before execution
4. **Streaming**: Use streaming for long responses to improve UX
5. **Error Handling**: Implement proper error handling in production

## Security Considerations

- API keys should be stored securely (environment variables, secrets manager)
- Validate all user inputs before passing to the API
- Implement rate limiting on your application level
- Consider request size limits to prevent abuse

## Testing

The module includes usage examples in `usage-example.ts` that demonstrate:

- Basic API calls
- Tool execution flows
- Streaming responses
- Error handling scenarios

```bash
# Run examples (ensure OPENAI_API_KEY is set)
npm run example:ai
```

## Migration from SDK

If you're migrating from the OpenAI SDK:

1. Replace `import { OpenAI } from 'openai'` with `import { OpenAIClient } from './api-client'`
2. Update configuration from `new OpenAI()` to `new OpenAIClient()`
3. Update method calls from `openai.chat.completions.create()` to `client.completion()`
4. The response structure is slightly different - see types.ts for details

## Limitations

- Only supports chat completions (not images, audio, etc.)
- No retry logic built-in (implement in your application if needed)
- Uses Fetch API (ensure compatibility or provide polyfill)
- Limited to OpenAI's function calling format for tools

## Contributing

When extending this module:

1. Follow the BaseApiClient pattern for new providers
2. Add comprehensive type definitions
3. Include proper error handling
4. Add usage examples
5. Update documentation