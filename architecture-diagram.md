# AI Coding Agent - Architecture Flow

```mermaid
graph TD
    A[CLI Command] --> B[Command Parser]
    B --> C[Context Builder]
    C --> D[Project Scanner]
    C --> E[Language Detector]
    
    F[AI API Client] --> G[Tool Calling Engine]
    G --> H[Tool Registry]
    
    H --> I[File Operations]
    H --> J[Code Analysis]
    H --> K[Git Tools]
    H --> L[Build Tools]
    H --> M[Refactor Tools]
    
    D --> N[Context Package]
    E --> N
    N --> G
    G --> F
    
    G --> O[Response Parser]
    O --> P[Tool Executor]
    P --> H
    
    O --> Q[Result Formatter]
    Q --> R[CLI Output]
    
    style A fill:#e1f5fe
    style F fill:#f3e5f5
    style G fill:#fff3e0
    style H fill:#e8f5e8
```

## Key Design Patterns

### 1. **Tool-Pattern Architecture**
- AI doesn't execute code directly
- AI calls tools → tools execute actions
- Each tool has specific, sandboxed capabilities

### 2. **Context-Aware Prompting**
```typescript
const context = {
  projectStructure,
  relevantFiles,
  dependencies,
  gitStatus,
  language: 'typescript'
};

const prompt = buildPrompt(userRequest, context, availableTools);
```

### 3. **Provider-Agnostic API Layer**
```typescript
interface AIProvider {
  call(prompt: string): Promise<AIResponse>;
  stream(prompt: string): AsyncIterable<AIResponse>;
}

class OpenAIProvider implements AIProvider { /* ... */ }
class AnthropicProvider implements AIProvider { /* ... */ }
```

This architecture gives you maximum flexibility while keeping the system maintainable!