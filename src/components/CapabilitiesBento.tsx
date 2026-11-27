import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Info,
  Code2,
  ListFilter,
  Wand2,
  ArrowUpRight,
  Copy,
  Check,
} from 'lucide-react';

interface CapabilitiesBentoProps {
  onRunPrompt: (prompt: string) => void;
  onNotify: (message: string, tone?: 'info' | 'success' | 'action') => void;
}

const EXPLAIN_MODES = {
  intuition: {
    label: 'Intuition',
    summary:
      'Instead of rereading the entire conversation history from scratch on every turn, prefix caching bookmarks the system instructions and earlier turns in high-speed memory.',
    detail: 'First-token latency drops by up to 62% across multi-turn debugging sessions.',
  },
  architecture: {
    label: 'Architecture',
    summary:
      'LangGraph hashes the immutable system + prior message prefix before invoking Gemini 3.5 Flash-Lite, reusing precomputed attention K/V tensors on cache hit.',
    detail: 'State checkpoints stay deterministic while only delta tokens are projected.',
  },
  complexity: {
    label: 'Complexity',
    summary:
      'Prefill cost shifts from O(N^2) over the full thread to O(delta * N) per new user turn, keeping interactive latency flat even past 50k tokens of code context.',
    detail: 'Measured median TTFT: 118ms on warm threads · 264 tok/s sustained stream.',
  },
} as const;

type ExplainModeKey = keyof typeof EXPLAIN_MODES;

const BUILD_SNIPPET = `export const agent = new StateGraph(FelixState)
  .addNode('reason', callFlashLite)
  .addNode('verify', runTypeChecks)
  .addConditionalEdges('verify', routeNext)
  .compile({ checkpointer: memorySaver });`;

export const CapabilitiesBento: React.FC<CapabilitiesBentoProps> = ({
  onRunPrompt,
  onNotify,
}) => {
  const [explainMode, setExplainMode] = useState<ExplainModeKey>('intuition');
  const [createView, setCreateView] = useState<'draft' | 'polished'>('polished');
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const handleCopySnippet = () => {
    navigator.clipboard?.writeText(BUILD_SNIPPET).catch(() => {});
    setCopiedSnippet(true);
    onNotify('LangGraph snippet copied to clipboard.', 'success');
    setTimeout(() => setCopiedSnippet(false), 1800);
  };

  return (
    <section id="capabilities" className="relative py-24 sm:py-28 scroll-mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <p className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8] tracking-wide">
            Core Capabilities · Four Focused Modes
          </p>
          <h2 className="mt-3 font-passero font-normal tracking-normal text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] text-[#0D0E11] dark:text-white text-balance">
            Built around the four workflows you reach for every day.
          </h2>
          <p className="mt-3.5 text-[20px] leading-snug text-slate-600 dark:text-[#94A3B8]">
            Every conversation starts clean and structured—switch seamlessly from deep conceptual breakdowns to production code, decision matrices, and finished technical drafts.
          </p>
        </motion.div>

        {/* 4-Pillar Asymmetric Bento Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* 01. EXPLAIN — Wide Left (7 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-7 flex flex-col justify-between p-6 sm:p-8 rounded-2xl bg-white/80 dark:bg-[#14161B]/80 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.08] hover:border-[#2563EB]/30 dark:hover:border-[#38BDF8]/30 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#EEF4FF] dark:bg-[#38BDF8]/10 text-[#2563EB] dark:text-[#38BDF8]">
                    <Info className="w-5 h-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <div className="text-xs font-mono text-slate-500 dark:text-[#8B94A7]">
                      01 · Conceptual Clarity
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-[#0D0E11] dark:text-white">
                      Explain
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onRunPrompt(
                      'Explain how LangGraph checkpointing preserves multi-step agent state across failures.'
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
                >
                  Try in FELIX
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              </div>

              <p className="mt-4 text-[18.5px] leading-snug text-slate-600 dark:text-[#94A3B8]">
                Break down complex computer science, distributed systems, and research topics with structured visual clarity tailored to your exact depth level.
              </p>
            </div>

            {/* Interactive Depth Switcher Preview */}
            <div className="mt-6 pt-5 border-t border-black/[0.07] dark:border-white/[0.07]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-mono text-slate-500 dark:text-[#8B94A7]">
                  Topic: KV-Cache Prefix Reuse
                </span>
                <div
                  role="tablist"
                  aria-label="Explanation depth"
                  className="inline-flex items-center gap-1 p-1 rounded-lg bg-black/[0.04] dark:bg-white/[0.04]"
                >
                  {(Object.keys(EXPLAIN_MODES) as ExplainModeKey[]).map((key) => {
                    const active = explainMode === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setExplainMode(key)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                          active
                            ? 'bg-white dark:bg-[#1E222D] text-[#0D0E11] dark:text-white shadow-xs'
                            : 'text-slate-600 dark:text-[#94A3B8] hover:text-[#0D0E11] dark:hover:text-white'
                        }`}
                      >
                        {EXPLAIN_MODES[key].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <p className="text-[13.5px] leading-relaxed text-[#0D0E11] dark:text-[#E2E8F0]">
                  {EXPLAIN_MODES[explainMode].summary}
                </p>
                <p className="text-xs font-mono tabular-nums text-[#2563EB] dark:text-[#38BDF8]">
                  {EXPLAIN_MODES[explainMode].detail}
                </p>
              </div>
            </div>
          </motion.article>

          {/* 02. BUILD — Compact Right (5 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.35, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-5 flex flex-col justify-between p-6 sm:p-8 rounded-2xl bg-white/80 dark:bg-[#14161B]/80 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.08] hover:border-[#2563EB]/30 dark:hover:border-[#38BDF8]/30 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#EEF4FF] dark:bg-[#38BDF8]/10 text-[#2563EB] dark:text-[#38BDF8]">
                    <Code2 className="w-5 h-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <div className="text-xs font-mono text-slate-500 dark:text-[#8B94A7]">
                      02 · Production Code
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-[#0D0E11] dark:text-white">
                      Build
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onRunPrompt(
                      'Write a clean TypeScript LangGraph workflow using Gemini 3.5 Flash-Lite with streaming output.'
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
                >
                  Try in FELIX
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              </div>

              <p className="mt-4 text-[18.5px] leading-snug text-slate-600 dark:text-[#94A3B8]">
                Get practical, production-ready coding guidance, rapid root-cause debugging, and clean architecture scaffolding without boilerplate noise.
              </p>
            </div>

            <div className="mt-6 rounded-xl bg-[#0B0D12] border border-white/[0.09] overflow-hidden">
              <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/[0.07] text-[11px] font-mono text-[#94A3B8]">
                <span>graph/felixAgent.ts</span>
                <button
                  type="button"
                  onClick={handleCopySnippet}
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  {copiedSnippet ? (
                    <>
                      <Check className="w-3 h-3 text-[#10B981]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3.5 text-[11.5px] font-mono leading-relaxed text-[#CBD5E1] overflow-x-auto">
                <code>{BUILD_SNIPPET}</code>
              </pre>
            </div>
          </motion.article>

          {/* 03. COMPARE — Compact Left (5 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.35, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-5 flex flex-col justify-between p-6 sm:p-8 rounded-2xl bg-white/80 dark:bg-[#14161B]/80 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.08] hover:border-[#2563EB]/30 dark:hover:border-[#38BDF8]/30 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#EEF4FF] dark:bg-[#38BDF8]/10 text-[#2563EB] dark:text-[#38BDF8]">
                    <ListFilter className="w-5 h-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <div className="text-xs font-mono text-slate-500 dark:text-[#8B94A7]">
                      03 · Decision Matrices
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-[#0D0E11] dark:text-white">
                      Compare
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onRunPrompt(
                      'Compare LangGraph state machines vs linear prompt chains for production AI assistants.'
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
                >
                  Try in FELIX
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              </div>

              <p className="mt-4 text-[18.5px] leading-snug text-slate-600 dark:text-[#94A3B8]">
                Side-by-side technical trade-offs, framework evaluations, and data-driven decision matrices tailored to your operational constraints.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-black/[0.07] dark:border-white/[0.07] overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-slate-500 dark:text-[#8B94A7] border-b border-black/[0.07] dark:border-white/[0.07]">
                    <th className="pb-2 font-medium">Metric</th>
                    <th className="pb-2 font-semibold text-[#0D0E11] dark:text-white">
                      LangGraph
                    </th>
                    <th className="pb-2 font-medium">Linear Chain</th>
                  </tr>
                </thead>
                <tbody className="font-mono tabular-nums text-[11.5px]">
                  <tr className="border-b border-black/[0.05] dark:border-white/[0.05]">
                    <td className="py-2 font-sans text-slate-600 dark:text-[#94A3B8]">
                      Cyclic Retry
                    </td>
                    <td className="py-2 text-[#10B981]">Native</td>
                    <td className="py-2 text-slate-500">Manual</td>
                  </tr>
                  <tr className="border-b border-black/[0.05] dark:border-white/[0.05]">
                    <td className="py-2 font-sans text-slate-600 dark:text-[#94A3B8]">
                      Resume State
                    </td>
                    <td className="py-2 text-[#38BDF8]">Exact Node</td>
                    <td className="py-2 text-slate-500">Full Restart</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-sans text-slate-600 dark:text-[#94A3B8]">
                      Median TTFT
                    </td>
                    <td className="py-2 text-[#0D0E11] dark:text-white">118 ms</td>
                    <td className="py-2 text-slate-500">340 ms</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.article>

          {/* 04. CREATE — Wide Right (7 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.35, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-7 flex flex-col justify-between p-6 sm:p-8 rounded-2xl bg-white/80 dark:bg-[#14161B]/80 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.08] hover:border-[#2563EB]/30 dark:hover:border-[#38BDF8]/30 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#EEF4FF] dark:bg-[#38BDF8]/10 text-[#2563EB] dark:text-[#38BDF8]">
                    <Wand2 className="w-5 h-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <div className="text-xs font-mono text-slate-500 dark:text-[#8B94A7]">
                      04 · Structured Synthesis
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-[#0D0E11] dark:text-white">
                      Create
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onRunPrompt(
                      'Draft a crisp engineering RFC for adding semantic conversation search to FELIX.'
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
                >
                  Try in FELIX
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              </div>

              <p className="mt-4 text-[18.5px] leading-snug text-slate-600 dark:text-[#94A3B8]">
                Turn rough scratchpad ideas into polished drafts, engineering RFCs, documentation, and repeatable structured workflows in one pass.
              </p>
            </div>

            {/* Interactive Draft -> Polished RFC Transform */}
            <div className="mt-6 pt-5 border-t border-black/[0.07] dark:border-white/[0.07]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-mono text-slate-500 dark:text-[#8B94A7]">
                  Live Transform Preview
                </span>
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-black/[0.04] dark:bg-white/[0.04]">
                  <button
                    type="button"
                    onClick={() => setCreateView('draft')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                      createView === 'draft'
                        ? 'bg-white dark:bg-[#1E222D] text-[#0D0E11] dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-[#94A3B8]'
                    }`}
                  >
                    Rough Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreateView('polished')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                      createView === 'polished'
                        ? 'bg-white dark:bg-[#1E222D] text-[#0D0E11] dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-[#94A3B8]'
                    }`}
                  >
                    Structured RFC
                  </button>
                </div>
              </div>

              <div className="mt-4 text-[13.5px] leading-relaxed">
                {createView === 'draft' ? (
                  <p className="font-mono text-xs text-slate-500 dark:text-[#8B94A7] leading-6">
                    need search across old chats fast — `/` shortcut should jump straight in, match both exact code identifiers and fuzzy concepts, keep local privacy strict, no spinner lag...
                  </p>
                ) : (
                  <div className="space-y-1.5 text-[#0D0E11] dark:text-[#E2E8F0]">
                    <div className="font-semibold text-sm">
                      RFC-014 · Hybrid Semantic Thread Search
                    </div>
                    <p className="text-[13px] text-slate-600 dark:text-[#94A3B8]">
                      Combines trigram lexical lookup (0.45) with cosine embedding recall (0.55) under a 40ms p95 budget, bound directly to the <kbd className="font-mono text-[11px] px-1 py-0.5 rounded bg-black/[0.06] dark:bg-white/[0.08]">/</kbd> shortcut with instant local purge.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
};
