---
name: openrouter
description: |
  OpenRouter integration patterns including function/tool calling, model routing, and A/B testing. Use when building agents, structured outputs, optimizing model selection, or running experiments. Trigger with phrases like 'openrouter functions', 'openrouter tools', 'openrouter agent', 'function calling', 'openrouter a/b test', 'model experiment', 'openrouter routing', 'model comparison'.
allowed-tools: Read, Write, Edit, Grep
version: 1.0.0
license: MIT
author: Jeremy Longshore <jeremy@intentsolutions.io>
---

# OpenRouter Integration Patterns

## Overview

This skill covers OpenRouter integration including function calling, tool use patterns, and advanced model routing with A/B testing.

## Prerequisites

- OpenRouter API key (`OPENROUTER_API_KEY`)
- Model that supports function calling (GPT-4, Claude, etc.)
- Metrics collection capability (for A/B testing)

---

## Part 1: Function Calling & Tool Use

### Basic Function Calling

```typescript
import OpenAI from 'openai';

const openrouter = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

const tools = [
  {
    type: 'function',
    function: {
      name: 'get_weather',
      description: 'Get the current weather in a location',
      parameters: {
        type: 'object',
        properties: {
          location: {
            type: 'string',
            description: 'The city and state, e.g. San Francisco, CA',
          },
          unit: {
            type: 'string',
            enum: ['celsius', 'fahrenheit'],
          },
        },
        required: ['location'],
      },
    },
  },
];

const response = await openrouter.chat.completions.create({
  model: 'openai/gpt-4o',
  messages: [{ role: 'user', content: 'What is the weather in Tokyo?' }],
  tools,
  tool_choice: 'auto',
});
```

### Handling Tool Calls

```typescript
async function handleToolCalls(response: any, tools: Record<string, Function>) {
  const message = response.choices[0].message;

  if (!message.tool_calls) {
    return message.content;
  }

  const toolResults = await Promise.all(
    message.tool_calls.map(async (toolCall: any) => {
      const fn = tools[toolCall.function.name];
      const args = JSON.parse(toolCall.function.arguments);
      const result = await fn(args);

      return {
        role: 'tool',
        tool_call_id: toolCall.id,
        content: JSON.stringify(result),
      };
    })
  );

  // Continue conversation with tool results
  const followUp = await openrouter.chat.completions.create({
    model: 'openai/gpt-4o',
    messages: [
      { role: 'user', content: 'What is the weather in Tokyo?' },
      message,
      ...toolResults,
    ],
  });

  return followUp.choices[0].message.content;
}
```

### Structured Output with Zod

```typescript
import { z } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';

const WeatherSchema = z.object({
  location: z.string().describe('City and country'),
  temperature: z.number().describe('Temperature value'),
  unit: z.enum(['celsius', 'fahrenheit']),
  conditions: z.string().describe('Weather conditions'),
});

const tools = [
  {
    type: 'function',
    function: {
      name: 'format_weather',
      description: 'Format weather data into structured output',
      parameters: zodToJsonSchema(WeatherSchema),
    },
  },
];
```

---

## Part 2: Model Routing & A/B Testing

### Multi-Criteria Router

```typescript
interface ModelProfile {
  id: string;
  costPer1kTokens: number;
  avgLatencyMs: number;
  qualityScore: number;
  maxTokens: number;
  supportsFunctions: boolean;
}

const models: ModelProfile[] = [
  {
    id: 'openai/gpt-4o',
    costPer1kTokens: 0.005,
    avgLatencyMs: 800,
    qualityScore: 95,
    maxTokens: 128000,
    supportsFunctions: true,
  },
  {
    id: 'anthropic/claude-3.5-sonnet',
    costPer1kTokens: 0.003,
    avgLatencyMs: 600,
    qualityScore: 93,
    maxTokens: 200000,
    supportsFunctions: true,
  },
  {
    id: 'openai/gpt-4o-mini',
    costPer1kTokens: 0.00015,
    avgLatencyMs: 400,
    qualityScore: 85,
    maxTokens: 128000,
    supportsFunctions: true,
  },
];

function selectModel(criteria: {
  maxCost?: number;
  maxLatency?: number;
  minQuality?: number;
  needsFunctions?: boolean;
  estimatedTokens?: number;
}): ModelProfile | null {
  return models
    .filter(m => {
      if (criteria.maxCost && m.costPer1kTokens > criteria.maxCost) return false;
      if (criteria.maxLatency && m.avgLatencyMs > criteria.maxLatency) return false;
      if (criteria.minQuality && m.qualityScore < criteria.minQuality) return false;
      if (criteria.needsFunctions && !m.supportsFunctions) return false;
      if (criteria.estimatedTokens && m.maxTokens < criteria.estimatedTokens) return false;
      return true;
    })
    .sort((a, b) => b.qualityScore - a.qualityScore)[0] || null;
}
```

### A/B Testing Framework

```typescript
interface Experiment {
  id: string;
  variants: {
    name: string;
    model: string;
    weight: number; // 0-100
  }[];
  metrics: {
    variant: string;
    requests: number;
    avgLatency: number;
    avgQuality: number;
    errorRate: number;
  }[];
}

class ABTestRouter {
  private experiments: Map<string, Experiment> = new Map();

  createExperiment(config: Omit<Experiment, 'metrics'>): void {
    this.experiments.set(config.id, {
      ...config,
      metrics: config.variants.map(v => ({
        variant: v.name,
        requests: 0,
        avgLatency: 0,
        avgQuality: 0,
        errorRate: 0,
      })),
    });
  }

  selectVariant(experimentId: string): string {
    const experiment = this.experiments.get(experimentId);
    if (!experiment) throw new Error(`Experiment ${experimentId} not found`);

    const random = Math.random() * 100;
    let cumulative = 0;

    for (const variant of experiment.variants) {
      cumulative += variant.weight;
      if (random <= cumulative) {
        return variant.model;
      }
    }

    return experiment.variants[0].model;
  }

  recordMetric(
    experimentId: string,
    variant: string,
    latency: number,
    quality: number,
    isError: boolean
  ): void {
    const experiment = this.experiments.get(experimentId);
    if (!experiment) return;

    const metric = experiment.metrics.find(m => m.variant === variant);
    if (!metric) return;

    const n = metric.requests;
    metric.avgLatency = (metric.avgLatency * n + latency) / (n + 1);
    metric.avgQuality = (metric.avgQuality * n + quality) / (n + 1);
    metric.errorRate = (metric.errorRate * n + (isError ? 1 : 0)) / (n + 1);
    metric.requests++;
  }

  getResults(experimentId: string): Experiment['metrics'] | null {
    return this.experiments.get(experimentId)?.metrics || null;
  }
}
```

### Usage Example

```typescript
const router = new ABTestRouter();

// Create experiment comparing models
router.createExperiment({
  id: 'chat-model-comparison',
  variants: [
    { name: 'gpt4o', model: 'openai/gpt-4o', weight: 50 },
    { name: 'claude', model: 'anthropic/claude-3.5-sonnet', weight: 50 },
  ],
});

// Use in request handler
async function handleChat(message: string) {
  const model = router.selectVariant('chat-model-comparison');
  const start = Date.now();

  try {
    const response = await openrouter.chat.completions.create({
      model,
      messages: [{ role: 'user', content: message }],
    });

    const latency = Date.now() - start;
    router.recordMetric('chat-model-comparison', model, latency, 1.0, false);

    return response.choices[0].message.content;
  } catch (error) {
    router.recordMetric('chat-model-comparison', model, 0, 0, true);
    throw error;
  }
}

// Check results
const results = router.getResults('chat-model-comparison');
console.log('A/B Test Results:', results);
```

### Gradual Rollout

```typescript
class GradualRollout {
  private currentPercentage: number = 0;
  private targetPercentage: number;
  private incrementPerHour: number;
  private startTime: number;

  constructor(target: number, hoursToComplete: number) {
    this.targetPercentage = target;
    this.incrementPerHour = target / hoursToComplete;
    this.startTime = Date.now();
  }

  shouldUseNewModel(): boolean {
    const hoursElapsed = (Date.now() - this.startTime) / (1000 * 60 * 60);
    this.currentPercentage = Math.min(
      this.targetPercentage,
      this.incrementPerHour * hoursElapsed
    );
    return Math.random() * 100 < this.currentPercentage;
  }
}

// Roll out new model over 24 hours to 100%
const rollout = new GradualRollout(100, 24);

async function handleRequest(message: string) {
  const model = rollout.shouldUseNewModel()
    ? 'anthropic/claude-3.5-sonnet'
    : 'openai/gpt-4o';

  return openrouter.chat.completions.create({
    model,
    messages: [{ role: 'user', content: message }],
  });
}
```

---

## Best Practices

### Function Calling
- Always validate tool arguments before execution
- Handle tool call errors gracefully
- Use descriptive function names and parameter descriptions
- Limit the number of tools to avoid confusion

### Model Routing
- Start with small traffic percentages for new models
- Monitor error rates closely during experiments
- Use statistical significance testing before conclusions
- Keep fallback models configured

### A/B Testing
- Run experiments for sufficient duration (days, not hours)
- Track multiple metrics (latency, quality, cost, errors)
- Document experiment hypotheses and conclusions
- Gradually increase traffic to winning variants

---

## Resources

- [OpenRouter Documentation](https://openrouter.ai/docs)
- [OpenRouter Models](https://openrouter.ai/models)
- [OpenRouter API Reference](https://openrouter.ai/docs/api-reference)
- [OpenRouter Status](https://status.openrouter.ai)
