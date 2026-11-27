export type PromptCategoryId = 'explain' | 'build' | 'compare' | 'create';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  codeBlock?: {
    language: string;
    filename: string;
    code: string;
  };
  table?: {
    headers: string[];
    rows: string[][];
  };
  graphSteps?: string[];
  latencyMs?: number;
  tokensPerSec?: number;
  timestamp: string;
}

export interface ConversationThread {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface PromptLauncherCard {
  id: PromptCategoryId;
  title: string;
  subtitle: string;
  samplePrompt: string;
}

export const PROMPT_LAUNCHER_CARDS: PromptLauncherCard[] = [
  {
    id: 'explain',
    title: 'Explain',
    subtitle: 'Break down a complex topic',
    samplePrompt: 'Explain how LangGraph checkpointing preserves multi-step agent state across failures.',
  },
  {
    id: 'build',
    title: 'Build',
    subtitle: 'Get practical coding guidance',
    samplePrompt: 'Write a clean TypeScript LangGraph workflow using Gemini 3.5 Flash-Lite with streaming output.',
  },
  {
    id: 'compare',
    title: 'Compare',
    subtitle: 'Find the better approach',
    samplePrompt: 'Compare LangGraph state machines vs linear prompt chains for production AI assistants.',
  },
  {
    id: 'create',
    title: 'Create',
    subtitle: 'Turn an idea into something new',
    samplePrompt: 'Draft a crisp engineering RFC for adding semantic conversation search to FELIX.',
  },
];

export const INITIAL_CONVERSATIONS: ConversationThread[] = [
  {
    id: 'conv-new',
    title: 'New Chat',
    updatedAt: 'Just now',
    messages: [],
  },
  {
    id: 'conv-langgraph',
    title: 'LangGraph state checkpointing',
    updatedAt: '14m ago',
    messages: [
      {
        id: 'm-lg-1',
        role: 'user',
        content: 'How should I structure a cyclic retry edge in LangGraph without creating infinite loops?',
        timestamp: '10:14 AM',
      },
      {
        id: 'm-lg-2',
        role: 'assistant',
        content:
          'Track an explicit `attempts` counter inside your typed `Annotation.Root` state and route through a conditional edge that terminates cleanly once the threshold is reached. Because every super-step is checkpointed, you can inspect or replay the exact failing node deterministically.',
        graphSteps: ['Classify Intent', 'Load Thread State', 'Synthesize Graph Pattern'],
        latencyMs: 124,
        tokensPerSec: 252,
        codeBlock: {
          language: 'typescript',
          filename: 'graph/retryEdge.ts',
          code: `const shouldRetry = (state: typeof AgentState.State) => {
  if (state.validationPassed) return 'synthesize';
  return state.attempts < 3 ? 'tool_executor' : 'fallback_reply';
};

workflow.addConditionalEdges('validator', shouldRetry, {
  synthesize: 'synthesize',
  tool_executor: 'tool_executor',
  fallback_reply: 'fallback_reply',
});`,
        },
        timestamp: '10:14 AM',
      },
    ],
  },
  {
    id: 'conv-latency',
    title: 'Sub-150ms token streaming',
    updatedAt: '2h ago',
    messages: [
      {
        id: 'm-lat-1',
        role: 'user',
        content: 'What gives Gemini 3.5 Flash-Lite the biggest latency win in interactive chat UIs?',
        timestamp: '8:42 AM',
      },
      {
        id: 'm-lat-2',
        role: 'assistant',
        content:
          'Three levers compound together: low time-to-first-token (TTFT) from Flash-Lite routing, incremental Server-Sent Events directly from LangGraph `streamMode: "messages"`, and prefix caching on system instructions so repeated turns avoid recomputing static context.',
        graphSteps: ['Parse Query', 'Recall Benchmark Context', 'Stream Answer'],
        latencyMs: 116,
        tokensPerSec: 268,
        timestamp: '8:42 AM',
      },
    ],
  },
];

export interface SimulatedResponsePayload {
  content: string;
  graphSteps: string[];
  latencyMs: number;
  tokensPerSec: number;
  codeBlock?: {
    language: string;
    filename: string;
    code: string;
  };
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export function generateSimulatedResponse(prompt: string): SimulatedResponsePayload {
  const q = prompt.toLowerCase();

  if (q.includes('compare') || q.includes('vs') || q.includes('trade-off') || q.includes('matrix')) {
    return {
      content:
        'For single-turn transformations, linear chains stay simple. Once your assistant needs tool retries, branching memory, or human-in-the-loop pauses, LangGraph provides deterministic state transitions without fragile glue code.',
      graphSteps: ['Analyze Criteria', 'Retrieve Architecture Benchmarks', 'Build Matrix'],
      latencyMs: 131,
      tokensPerSec: 249,
      table: {
        headers: ['Dimension', 'LangGraph State Machine', 'Linear Prompt Chain'],
        rows: [
          ['Cyclic Retries', 'Native conditional edges', 'Manual try/catch loops'],
          ['Thread Memory', 'Automatic checkpointer per step', 'External custom DB layer'],
          ['Streaming Trace', 'Per-node + token event stream', 'Final output only'],
          ['Failure Recovery', 'Resume from exact node ID', 'Restart entire chain'],
        ],
      },
    };
  }

  if (
    q.includes('build') ||
    q.includes('code') ||
    q.includes('typescript') ||
    q.includes('workflow') ||
    q.includes('implement') ||
    q.includes('debug')
  ) {
    return {
      content:
        'Here is a minimal, production-ready FELIX graph node pairing Gemini 3.5 Flash-Lite with typed LangGraph state and token-level streaming. Each turn persists cleanly to the thread checkpointer.',
      graphSteps: ['Route to Builder', 'Validate Types', 'Emit Streaming Code'],
      latencyMs: 128,
      tokensPerSec: 264,
      codeBlock: {
        language: 'typescript',
        filename: 'felix/agentGraph.ts',
        code: `import { StateGraph, MemorySaver, Annotation } from '@langchain/langgraph';

const FelixState = Annotation.Root({
  messages: Annotation<Array<{ role: string; text: string }>>({
    reducer: (prev, next) => prev.concat(next),
    default: () => [],
  }),
  intent: Annotation<'explain' | 'build' | 'compare' | 'create'>(),
});

export const felixGraph = new StateGraph(FelixState)
  .addNode('classify', routeIntentNode)
  .addNode('flash_lite', callGeminiFlashLite)
  .addEdge('__start__', 'classify')
  .addEdge('classify', 'flash_lite')
  .compile({ checkpointer: new MemorySaver() });`,
      },
    };
  }

  if (
    q.includes('rfc') ||
    q.includes('create') ||
    q.includes('draft') ||
    q.includes('spec') ||
    q.includes('document') ||
    q.includes('write')
  ) {
    return {
      content:
        'RFC-014: Semantic Thread Search for FELIX Workspace\n\n1. Goal: Let users press `/` to search across thousands of local conversations by both exact keyword and semantic intent under 40ms.\n2. Indexing Pipeline: On each assistant turn completion, enqueue a background embedding job bound to the LangGraph `thread_id`.\n3. Hybrid Retrieval: Combine trigram lexical scoring (weight 0.45) with cosine vector similarity (weight 0.55), highlighting matched snippets directly in the sidebar.\n4. Privacy Boundary: Embeddings remain scoped strictly to the user workspace with instant thread purge on delete.',
      graphSteps: ['Extract Scope', 'Structure RFC Sections', 'Polish Copy'],
      latencyMs: 122,
      tokensPerSec: 258,
    };
  }

  if (
    q.includes('explain') ||
    q.includes('checkpoint') ||
    q.includes('how') ||
    q.includes('raft') ||
    q.includes('kv-cache') ||
    q.includes('memory')
  ) {
    return {
      content:
        'LangGraph checkpointing treats every graph super-step like an immutable commit. After each node finishes executing, the runtime serializes the full state channel snapshot keyed by `thread_id` and `checkpoint_id`.\n\nIf a downstream tool call times out or the user reloads the tab, FELIX reloads the exact prior snapshot and resumes only the unfinished node—never repeating completed reasoning steps or losing conversation context.',
      graphSteps: ['Decompose Concept', 'Map Execution Layers', 'Verify Clarity'],
      latencyMs: 118,
      tokensPerSec: 271,
      codeBlock: {
        language: 'json',
        filename: 'checkpoint-snapshot.json',
        code: `{
  "thread_id": "felix_thr_904a",
  "step": 3,
  "active_node": "synthesize_response",
  "parent_checkpoint": "cp_02_tool_verified",
  "resumable": true
}`,
      },
    };
  }

  return {
    content: `Here is a structured breakdown for "${prompt.trim()}":\n\n• Core Framing: Isolate the primary bottleneck first—define the exact input contract, latency budget, and expected state transition before writing implementation code.\n• Recommended Execution Path: Use Gemini 3.5 Flash-Lite for fast first-pass reasoning and branch into a LangGraph verification node whenever deterministic formatting or external tool calls are required.\n• Next Step: Ask me to scaffold the code, compare two implementation trade-offs, or turn this into a crisp technical spec.`,
    graphSteps: ['Analyze Prompt', 'Load Thread Context', 'Synthesize Response'],
    latencyMs: 119,
    tokensPerSec: 261,
  };
}

export interface UseCaseWorkflow {
  id: string;
  label: string;
  role: string;
  headline: string;
  description: string;
  prompt: string;
  steps: string[];
  metricLabel: string;
  metricValue: string;
  outputPreview: string;
  codePreview?: string;
}

export const USE_CASE_WORKFLOWS: UseCaseWorkflow[] = [
  {
    id: 'systems',
    label: 'Systems Engineering',
    role: 'Backend & Infrastructure',
    headline: 'Debug distributed bottlenecks and scaffold resilient services.',
    description:
      'Feed stack traces, Postgres query plans, or concurrency constraints into FELIX. Stateful threads keep your schema and invariants active across every follow-up turn.',
    prompt: 'Write a clean TypeScript LangGraph workflow using Gemini 3.5 Flash-Lite with streaming output.',
    steps: ['Parse Stack Context', 'Inspect Invariants', 'Emit Typed Patch'],
    metricLabel: 'Median First Token',
    metricValue: '118 ms',
    outputPreview:
      'Isolates lock contention on the hot index, proposes a non-blocking migration path, and emits a type-safe implementation ready to paste.',
    codePreview: `CREATE INDEX CONCURRENTLY idx_threads_updated
  ON workspace_threads (user_id, updated_at DESC)
  WHERE archived_at IS NULL;`,
  },
  {
    id: 'research',
    label: 'Deep Research',
    role: 'Computer Science & ML',
    headline: 'Deconstruct papers into crisp intuition, architecture, and math.',
    description:
      'Move effortlessly from high-level mental models to exact equations and tensor shapes without losing the thread of your investigation.',
    prompt: 'Explain how LangGraph checkpointing preserves multi-step agent state across failures.',
    steps: ['Deconstruct Claims', 'Cross-Check Mechanics', 'Structure Summary'],
    metricLabel: 'Context Retention',
    metricValue: '1M tokens',
    outputPreview:
      'Breaks down FlashAttention tiling, KV-cache memory bounds, or consensus protocols with exact complexity tables and concrete examples.',
    codePreview: `Memory Bound: O(N * d)  ->  Tiled SRAM Pass: O(N^2 * d^2 / M)
Checkpointer Snapshot: immutable per super-step (O(1) resume)`,
  },
  {
    id: 'writing',
    label: 'Technical Writing',
    role: 'RFCs & Documentation',
    headline: 'Convert scattered notes into clear engineering specs and docs.',
    description:
      'Paste bullet-point brainstorms and let FELIX organize architecture goals, non-goals, API contracts, and rollout checklists with zero filler.',
    prompt: 'Draft a crisp engineering RFC for adding semantic conversation search to FELIX.',
    steps: ['Extract Constraints', 'Draft RFC Outline', 'Tighten Technical Prose'],
    metricLabel: 'Stream Throughput',
    metricValue: '260 tok/s',
    outputPreview:
      'Produces crisp decision records, API changelogs, and onboarding guides formatted cleanly in Markdown with zero fluff.',
    codePreview: `## RFC-014 · Hybrid Semantic Thread Search
- Target p95 query latency: < 40ms across 10k threads
- Scoring blend: 0.45 trigram lexical + 0.55 cosine vector`,
  },
  {
    id: 'architecture',
    label: 'Architecture Review',
    role: 'Technical Decision Making',
    headline: 'Evaluate trade-offs side by side with objective matrices.',
    description:
      'Stop wading through opinionated blog posts. Generate structured comparison tables tuned to your exact latency, team size, and operational budget.',
    prompt: 'Compare LangGraph state machines vs linear prompt chains for production AI assistants.',
    steps: ['Normalize Criteria', 'Score Trade-offs', 'Render Matrix'],
    metricLabel: 'Structured Accuracy',
    metricValue: '4-Step Verify',
    outputPreview:
      'Weighs failure recovery, operational complexity, cold-start latency, and cost profiles in a single scannable matrix.',
    codePreview: `Choice: LangGraph Checkpointer + Flash-Lite
Win: Deterministic resume on tool timeout · Zero duplicate LLM spend`,
  },
];

export interface ShortcutItem {
  keys: string[];
  action: string;
  detail: string;
  triggerId: 'new-chat' | 'search' | 'send' | 'newline' | 'sidebar' | 'fullscreen';
}

export const KEYBOARD_SHORTCUTS: ShortcutItem[] = [
  {
    keys: ['Ctrl', 'K'],
    action: 'New chat',
    detail: 'Start a fresh stateful LangGraph thread instantly.',
    triggerId: 'new-chat',
  },
  {
    keys: ['/'],
    action: 'Quick search',
    detail: 'Jump directly to the sidebar conversation filter.',
    triggerId: 'search',
  },
  {
    keys: ['Enter'],
    action: 'Send message',
    detail: 'Dispatch prompt to Gemini 3.5 Flash-Lite stream.',
    triggerId: 'send',
  },
  {
    keys: ['Shift', 'Enter'],
    action: 'New line',
    detail: 'Insert multi-line prompts or pasted code blocks.',
    triggerId: 'newline',
  },
  {
    keys: ['Ctrl', 'B'],
    action: 'Toggle sidebar',
    detail: 'Collapse navigation for distraction-free focus.',
    triggerId: 'sidebar',
  },
  {
    keys: ['Esc'],
    action: 'Exit modal / blur',
    detail: 'Close fullscreen workspace or clear active search.',
    triggerId: 'fullscreen',
  },
];
