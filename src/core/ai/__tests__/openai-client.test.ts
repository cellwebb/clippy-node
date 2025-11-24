import { OpenAIClient } from '../api-client';
import { ToolDefinition } from '../types';

// Mock fetch for testing
global.fetch = jest.fn();

describe('OpenAIClient', () => {
  let client: OpenAIClient;
  
  beforeEach(() => {
    client = new OpenAIClient({
      apiKey: 'test-api-key',
      model: 'gpt-3.5-turbo',
      timeout: 5000,
    });
    (fetch as jest.Mock).mockClear();
  });

  describe('constructor', () => {
    it('should initialize with default values', () => {
      const defaultClient = new OpenAIClient({
        apiKey: 'test-key',
      });
      expect(defaultClient).toBeInstanceOf(OpenAIClient);
    });

    it('should initialize with custom values', () => {
      const customClient = new OpenAIClient({
        apiKey: 'test-key',
        model: 'gpt-4',
        baseUrl: 'https://custom.api.com/v1',
        timeout: 60000,
      });
      expect(customClient).toBeInstanceOf(OpenAIClient);
    });
  });

  describe('completion', () => {
    it('should make a successful completion request', async () => {
      const mockResponse = {
        id: 'chat-123',
        choices: [{
          message: {
            content: 'Hello! How can I help you today?',
          },
          finish_reason: 'stop',
        }],
        usage: {
          prompt_tokens: 10,
          completion_tokens: 10,
          total_tokens: 20,
        },
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const request = {
        messages: [
          { role: 'user' as const, content: 'Hello' },
        ],
      };

      const response = await client.completion(request);

      expect(fetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer test-api-key',
          },
          body: expect.stringContaining('Hello'),
        }
      );

      expect(response.id).toBe('chat-123');
      expect(response.content).toBe('Hello! How can I help you today?');
      expect(response.usage.totalTokens).toBe(20);
      expect(response.toolCalls).toEqual([]);
    });

    it('should handle tool calls correctly', async () => {
      const mockResponse = {
        id: 'chat-456',
        choices: [{
          message: {
            content: null,
            tool_calls: [{
              id: 'call_123',
              type: 'function',
              function: {
                name: 'get_weather',
                arguments: '{"location": "New York", "units": "celsius"}',
              },
            }],
          },
          finish_reason: 'tool_calls',
        }],
        usage: {
          prompt_tokens: 15,
          completion_tokens: 5,
          total_tokens: 20,
        },
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const weatherTool: ToolDefinition = {
        name: 'get_weather',
        description: 'Get weather information',
        parameters: {
          type: 'object',
          properties: {
            location: { type: 'string', description: 'Location' },
            units: { type: 'string', description: 'Units' },
          },
          required: ['location'],
        },
      };

      const request = {
        messages: [
          { role: 'user' as const, content: 'What is the weather in New York?' },
        ],
        tools: [weatherTool],
      };

      const response = await client.completion(request);

      expect(response.toolCalls).toHaveLength(1);
      expect(response.toolCalls[0].name).toBe('get_weather');
      expect(response.toolCalls[0].arguments).toBe('{"location": "New York", "units": "celsius"}');
      expect(response.finishReason).toBe('tool_calls');
    });

    it('should handle API errors properly', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({
          error: { message: 'Invalid API key' },
        }),
      });

      await expect(
        client.completion({
          messages: [{ role: 'user' as const, content: 'test' }],
        })
      ).rejects.toThrow('Invalid API key');
    });

    it('should handle network errors', async () => {
      (fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      await expect(
        client.completion({
          messages: [{ role: 'user' as const, content: 'test' }],
        })
      ).rejects.toThrow('Network error');
    });
  });

  describe('streamCompletion', () => {
    it('should stream responses correctly', async () => {
      const streamData = [
        'data: {"choices":[{"delta":{"content":"Hello"}}]}\n\n',
        'data: {"choices":[{"delta":{"content":" world"}}]}\n\n',
        'data: {"choices":[{"delta":{},"finish_reason":"stop"}]}\n\n',
        'data: [DONE]\n\n',
      ];

      const mockStream = new ReadableStream({
        async start(controller) {
          for (const chunk of streamData) {
            controller.enqueue(new TextEncoder().encode(chunk));
            await new Promise(resolve => setTimeout(resolve, 10));
          }
          controller.close();
        },
      });

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        body: mockStream,
      });

      const chunks: string[] = [];
      
      for await (const chunk of client.streamCompletion({
        messages: [{ role: 'user' as const, content: 'Say hello' }],
      })) {
        if (chunk.content) {
          chunks.push(chunk.content);
        }
      }

      expect(chunks).toEqual(['Hello', ' world']);
    });

    it('should handle streaming errors', async () => {
      (fetch as jest.Mock).mockRejectedValueOnce(new Error('Streaming failed'));

      const asyncGen = client.streamCompletion({
        messages: [{ role: 'user' as const, content: 'test' }],
      });

      await expect(asyncGen.next()).rejects.toThrow();
    });
  });

  describe('testConnection', () => {
    it('should return true for successful connection', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      const result = await client.testConnection();
      expect(result).toBe(true);
      expect(fetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-api-key',
          }),
        })
      );
    });

    it('should return false for failed connection', async () => {
      (fetch as jest.Mock).mockRejectedValueOnce(new Error('Connection failed'));

      const result = await client.testConnection();
      expect(result).toBe(false);
    });
  });

  describe('getModels', () => {
    it('should return list of GPT models', async () => {
      const mockModelsResponse = {
        data: [
          { id: 'gpt-3.5-turbo' },
          { id: 'gpt-4' },
          { id: 'text-davinci-003' }, // Should be filtered out
        ],
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockModelsResponse,
      });

      const models = await client.getModels();
      expect(models).toEqual(['gpt-3.5-turbo', 'gpt-4']);
    });
  });

  describe('tool formatting', () => {
    it('should format tools for OpenAI API', async () => {
      const mockResponse = {
        id: 'chat-789',
        choices: [{
          message: { content: 'Response' },
          finish_reason: 'stop',
        }],
        usage: {
          prompt_tokens: 10,
          completion_tokens: 10,
          total_tokens: 20,
        },
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const calculatorTool: ToolDefinition = {
        name: 'calculate',
        description: 'Perform mathematical calculations',
        parameters: {
          type: 'object',
          properties: {
            expression: { type: 'string', description: 'Math expression' },
          },
          required: ['expression'],
        },
      };

      await client.completion({
        messages: [{ role: 'user' as const, content: 'Calculate 2+2' }],
        tools: [calculatorTool],
      });

      const requestBody = JSON.parse((fetch as jest.Mock).mock.calls[0][1].body);
      
      expect(requestBody.tools).toEqual([{
        type: 'function',
        function: {
          name: 'calculate',
          description: 'Perform mathematical calculations',
          parameters: calculatorTool.parameters,
        },
      }]);
    });
  });
});