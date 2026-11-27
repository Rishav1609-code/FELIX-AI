import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Zap, GitBranch, Keyboard, Play, RotateCcw } from 'lucide-react';
import { KEYBOARD_SHORTCUTS, ShortcutItem } from '../data/felixData';

interface ArchitectureSectionProps {
  onTriggerShortcut: (id: ShortcutItem['triggerId']) => void;
}

const LANGGRAPH_NODES = [
  {
    id: 'router',
    label: '01. Intent Router',
    latency: '14 ms',
    summary:
      'Classifies each message into Explain, Build, Compare, or Create and selects the minimal system context needed.',
    stateKeys: 'state.intent · state.thread_id',
  },
  {
    id: 'memory',
    label: '02. Thread Checkpointer',
    latency: '9 ms',
    summary:
      'Hydrates durable conversation history and previous tool outputs per super-step so retries never duplicate work.',
    stateKeys: 'checkpoint_id · messages[]',
  },
  {
    id: 'flash',
    label: '03. Gemini 3.5 Flash-Lite',
    latency: '118 ms TTFT',
    summary:
      'Executes low-latency reasoning with warm prefix caching and emits incremental token deltas directly to the UI.',
    stateKeys: 'streamMode: "messages"',
  },
  {
    id: 'verify',
    label: '04. Verification & Stream',
    latency: '264 tok/s',
    summary:
      'Validates structured code fences, tables, and citations before committing the turn snapshot to thread storage.',
    stateKeys: 'status: "ready" · saved: true',
  },
];

const BENCHMARK_SAMPLE =
  'Streaming structured TypeScript graph nodes via Gemini 3.5 Flash-Lite with warm prefix caching and persistent LangGraph thread state.';

export const ArchitectureSection: React.FC<ArchitectureSectionProps> = ({
  onTriggerShortcut,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState(LANGGRAPH_NODES[0].id);
  const [benchRunning, setBenchRunning] = useState(false);
  const [benchText, setBenchText] = useState(BENCHMARK_SAMPLE);
  const [benchTtft, setBenchTtft] = useState(118);
  const [benchSpeed, setBenchSpeed] = useState(264);
  const benchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (benchTimerRef.current) window.clearInterval(benchTimerRef.current);
    };
  }, []);

  const handleRunStreamTest = () => {
    if (benchTimerRef.current) window.clearInterval(benchTimerRef.current);
    setBenchRunning(true);
    setBenchText('');
    const targetTtft = 109 + Math.floor(Math.random() * 19);
    const targetSpeed = 248 + Math.floor(Math.random() * 28);
    setBenchTtft(targetTtft);
    setBenchSpeed(targetSpeed);

    const words = BENCHMARK_SAMPLE.split(' ');
    let idx = 0;

    setTimeout(() => {
      benchTimerRef.current = window.setInterval(() => {
        idx += 2;
        setBenchText(words.slice(0, idx).join(' '));
        if (idx >= words.length && benchTimerRef.current) {
          window.clearInterval(benchTimerRef.current);
          benchTimerRef.current = null;
          setBenchRunning(false);
        }
      }, 28);
    }, targetTtft);
  };

  const activeNode =
    LANGGRAPH_NODES.find((n) => n.id === selectedNodeId) || LANGGRAPH_NODES[0];

  return (
    <section
      id="architecture"
      className="relative py-24 sm:py-28 border-t border-black/[0.06] dark:border-white/[0.06] scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-2xl">
          <p className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8] tracking-wide">
            Under the Hood · Engine &amp; Ergonomics
          </p>
          <h2 className="mt-3 font-passero font-normal tracking-normal text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] text-[#0D0E11] dark:text-white text-balance">
            Near-zero latency meets stateful multi-step reasoning.
          </h2>
          <p className="mt-3.5 text-[20px] leading-snug text-slate-600 dark:text-[#94A3B8]">
            FELIX pairs Gemini 3.5 Flash-Lite for immediate response speed with LangGraph for durable conversation memory, predictable branching, and reliable tool execution.
          </p>
        </div>

        {/* Two-Column Engine Cards */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Gemini 3.5 Flash-Lite Speed Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-between p-6 sm:p-8 rounded-2xl bg-white/80 dark:bg-[#14161B]/80 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.08]"
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#EEF4FF] dark:bg-[#38BDF8]/10 text-[#2563EB] dark:text-[#38BDF8]">
                    <Zap className="w-5 h-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <div className="text-xs font-mono text-slate-500 dark:text-[#8B94A7]">
                      Inference Engine
                    </div>
                    <h3 className="text-lg font-bold tracking-tight text-[#0D0E11] dark:text-white">
                      Gemini 3.5 Flash-Lite
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRunStreamTest}
                  disabled={benchRunning}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/[0.10] dark:border-white/[0.10] text-xs font-medium text-[#0D0E11] dark:text-white hover:border-[#38BDF8]/50 transition-colors active:scale-95 whitespace-nowrap"
                >
                  {benchRunning ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5 animate-spin text-[#38BDF8]" />
                      Streaming
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-[#38BDF8]" />
                      Test Stream
                    </>
                  )}
                </button>
              </div>

              <p className="mt-4 text-[18.5px] leading-snug text-slate-600 dark:text-[#94A3B8]">
                Tuned for conversational speed. Answers begin streaming almost the instant you press Enter, keeping your flow state unbroken during intense coding and research sessions.
              </p>

              {/* Key Quantitative Readouts */}
              <div className="mt-6 grid grid-cols-3 gap-4 py-4 border-y border-black/[0.07] dark:border-white/[0.07]">
                <div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-[#8B94A7]">
                    First Token
                  </div>
                  <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#0D0E11] dark:text-white">
                    {benchTtft}ms
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-[#8B94A7]">
                    Throughput
                  </div>
                  <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#10B981]">
                    {benchSpeed} tok/s
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-[#8B94A7]">
                    Context Window
                  </div>
                  <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#0D0E11] dark:text-white">
                    1M
                  </div>
                </div>
              </div>
            </div>

            {/* Live Stream Output Box */}
            <div className="mt-5 p-4 rounded-xl bg-black/[0.03] dark:bg-[#0B0D12] border border-black/[0.06] dark:border-white/[0.07] min-h-[82px]">
              <div className="text-[11px] font-mono text-slate-500 dark:text-[#8B94A7] mb-1.5">
                Live Token Stream
              </div>
              <p className="text-[13px] font-mono leading-relaxed text-[#0D0E11] dark:text-[#CBD5E1]">
                {benchText}
                {benchRunning && (
                  <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-[#38BDF8] animate-pulse" />
                )}
              </p>
            </div>
          </motion.div>

          {/* Stateful LangGraph Inspector Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.35, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-between p-6 sm:p-8 rounded-2xl bg-white/80 dark:bg-[#14161B]/80 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.08]"
          >
            <div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#EEF4FF] dark:bg-[#38BDF8]/10 text-[#2563EB] dark:text-[#38BDF8]">
                  <GitBranch className="w-5 h-5" strokeWidth={1.75} />
                </span>
                <div>
                  <div className="text-xs font-mono text-slate-500 dark:text-[#8B94A7]">
                    Stateful Orchestration
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-[#0D0E11] dark:text-white">
                    LangGraph Runtime
                  </h3>
                </div>
              </div>

              <p className="mt-4 text-[18.5px] leading-snug text-slate-600 dark:text-[#94A3B8]">
                Every conversation runs as a typed state graph with persistent checkpoints, cyclic verification edges, and deterministic tool execution. Select a node to inspect its role.
              </p>

              {/* Interactive Graph Nodes */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {LANGGRAPH_NODES.map((node) => {
                  const isActive = node.id === activeNode.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`text-left p-3 rounded-xl border transition-all active:scale-[0.985] ${
                        isActive
                          ? 'bg-[#EEF4FF] dark:bg-[#38BDF8]/10 border-[#2563EB]/40 dark:border-[#38BDF8]/45 text-[#0D0E11] dark:text-white'
                          : 'bg-black/[0.02] dark:bg-white/[0.02] border-black/[0.07] dark:border-white/[0.07] text-slate-600 dark:text-[#94A3B8] hover:border-black/20 dark:hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold truncate">
                          {node.label}
                        </span>
                        <span className="text-[11px] font-mono tabular-nums text-[#2563EB] dark:text-[#38BDF8] shrink-0">
                          {node.latency}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Node Detail */}
            <div className="mt-5 p-4 rounded-xl bg-black/[0.03] dark:bg-[#0B0D12] border border-black/[0.06] dark:border-white/[0.07]">
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-[#8B94A7] mb-1.5">
                <span>{activeNode.label}</span>
                <span className="text-[#10B981]">{activeNode.stateKeys}</span>
              </div>
              <p className="text-[13px] leading-relaxed text-[#0D0E11] dark:text-[#CBD5E1]">
                {activeNode.summary}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Keyboard-First Navigation Strip */}
        <div
          id="shortcuts"
          className="mt-12 p-6 sm:p-8 rounded-2xl bg-white/80 dark:bg-[#14161B]/80 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.08] scroll-mt-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/[0.07] dark:border-white/[0.07]">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#EEF4FF] dark:bg-[#38BDF8]/10 text-[#2563EB] dark:text-[#38BDF8]">
                <Keyboard className="w-5 h-5" strokeWidth={1.75} />
              </span>
              <div>
                <h3 className="text-lg font-bold tracking-tight text-[#0D0E11] dark:text-white">
                  Keyboard-First Navigation
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#8B94A7]">
                  Keep your hands on the home row. Click any shortcut below—or press it live—to try it in the workspace.
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-[#8B94A7] whitespace-nowrap">
              Zero mouse friction
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {KEYBOARD_SHORTCUTS.map((item) => (
              <button
                key={item.action}
                type="button"
                onClick={() => onTriggerShortcut(item.triggerId)}
                className="group text-left flex flex-col justify-between p-4 rounded-xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.06] dark:border-white/[0.07] hover:border-[#2563EB]/35 dark:hover:border-[#38BDF8]/40 transition-all active:scale-[0.985]"
              >
                <div className="flex items-center justify-between gap-3 w-full">
                  <span className="text-[13.5px] font-semibold text-[#0D0E11] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#38BDF8] transition-colors">
                    {item.action}
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0">
                    {item.keys.map((key, idx) => (
                      <React.Fragment key={key}>
                        <kbd className="px-2 py-0.5 text-[11px] font-mono rounded-md bg-white dark:bg-[#1C202B] border border-black/[0.12] dark:border-white/[0.14] text-[#0D0E11] dark:text-[#E2E8F0] shadow-[0_1px_0_rgba(0,0,0,0.08)] dark:shadow-[0_1px_0_rgba(255,255,255,0.08)]">
                          {key}
                        </kbd>
                        {idx < item.keys.length - 1 && (
                          <span className="text-[10px] text-slate-400">+</span>
                        )}
                      </React.Fragment>
                    ))}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-[#8B94A7]">
                  {item.detail}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
