import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Terminal } from 'lucide-react';
import { USE_CASE_WORKFLOWS } from '../data/felixData';

interface UseCasesSectionProps {
  onRunPrompt: (prompt: string) => void;
}

export const UseCasesSection: React.FC<UseCasesSectionProps> = ({ onRunPrompt }) => {
  const [selectedId, setSelectedId] = useState(USE_CASE_WORKFLOWS[0].id);
  const active =
    USE_CASE_WORKFLOWS.find((w) => w.id === selectedId) || USE_CASE_WORKFLOWS[0];

  return (
    <section
      id="use-cases"
      className="relative py-24 sm:py-28 border-t border-black/[0.06] dark:border-white/[0.06] scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8] tracking-wide">
              Use Cases · Stateful Workflows in Action
            </p>
            <h2 className="mt-3 font-passero font-normal tracking-normal text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] text-[#0D0E11] dark:text-white text-balance">
              One focused workspace across engineering, research, and writing.
            </h2>
          </div>

          {/* Segmented Workflow Tabs */}
          <div
            role="tablist"
            aria-label="Workflow use cases"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.04] border border-black/[0.07] dark:border-white/[0.07]"
          >
            {USE_CASE_WORKFLOWS.map((item) => {
              const isSelected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(item.id)}
                  className={`relative px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'text-[#0D0E11] dark:text-white'
                      : 'text-slate-600 dark:text-[#94A3B8] hover:text-[#0D0E11] dark:hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="usecase-active-tab"
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-[#1B1F2A] border border-black/[0.07] dark:border-white/[0.10] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Workflow Showcase */}
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* Narrative Left */}
          <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 rounded-2xl bg-white/80 dark:bg-[#14161B]/80 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.08]">
            <div>
              <div className="text-xs font-mono text-slate-500 dark:text-[#8B94A7]">
                {active.role}
              </div>
              <h3 className="mt-2.5 text-2xl font-bold tracking-tight text-[#0D0E11] dark:text-white text-balance">
                {active.headline}
              </h3>
              <p className="mt-3.5 text-[18.5px] leading-snug text-slate-600 dark:text-[#94A3B8]">
                {active.description}
              </p>

              {/* Execution Step Trail */}
              <div className="mt-6 pt-5 border-t border-black/[0.07] dark:border-white/[0.07]">
                <div className="text-[11px] font-mono text-slate-500 dark:text-[#8B94A7]">
                  LangGraph Execution Path
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-mono text-[#0D0E11] dark:text-[#E2E8F0]">
                  {active.steps.map((step, i) => (
                    <React.Fragment key={step}>
                      <span className="text-[#2563EB] dark:text-[#38BDF8]">{step}</span>
                      {i < active.steps.length - 1 && (
                        <span className="text-slate-400" aria-hidden="true">
                          →
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-black/[0.07] dark:border-white/[0.07]">
              <div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-[#8B94A7]">
                  {active.metricLabel}
                </div>
                <div className="text-lg font-bold font-mono tabular-nums text-[#0D0E11] dark:text-white">
                  {active.metricValue}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onRunPrompt(active.prompt)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold text-white bg-gradient-to-r from-[#38BDF8] to-[#2563EB] hover:brightness-110 transition-all active:scale-[0.98] whitespace-nowrap"
              >
                Run in FELIX
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Live Output Preview Right */}
          <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-8 rounded-2xl bg-[#0B0D12] text-[#E2E8F0] border border-white/[0.09]">
            <div>
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
                <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8]">
                  <Terminal className="w-4 h-4 text-[#38BDF8]" strokeWidth={1.75} />
                  <span>Prompt &amp; Structured Output</span>
                </div>
                <span className="text-[11px] font-mono text-[#10B981]">
                  Gemini 3.5 Flash-Lite
                </span>
              </div>

              <div className="mt-5">
                <div className="text-[11px] font-mono text-[#8B94A7]">User Prompt</div>
                <p className="mt-1.5 text-[14px] text-white font-medium leading-relaxed">
                  “{active.prompt}”
                </p>
              </div>

              <div className="mt-6">
                <div className="text-[11px] font-mono text-[#8B94A7]">
                  FELIX Synthesis
                </div>
                <p className="mt-1.5 text-[18px] leading-snug text-[#CBD5E1]">
                  {active.outputPreview}
                </p>
              </div>
            </div>

            {active.codePreview && (
              <pre className="mt-6 p-4 rounded-xl bg-white/[0.03] border border-white/[0.07] text-[12px] font-mono leading-relaxed text-[#7DD3FC] overflow-x-auto">
                <code>{active.codePreview}</code>
              </pre>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
