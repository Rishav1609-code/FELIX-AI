import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { FelixHeroEmblem, FelixLogo } from './FelixLogo';

interface FooterCtaProps {
  onLaunchWorkspace: () => void;
  onScrollToDemo: () => void;
}

export const FooterCta: React.FC<FooterCtaProps> = ({
  onLaunchWorkspace,
  onScrollToDemo,
}) => {
  return (
    <div className="relative pt-12 pb-12">
      {/* Bottom CTA Glass Card */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-3xl bg-[#111319] text-white border border-white/[0.10] px-6 py-16 sm:px-12 sm:py-20 text-center shadow-[0_24px_70px_-20px_rgba(0,0,0,0.6)]"
        >
          {/* Focused Cyan-to-Royal-Blue Radial Glow Behind F Icon */}
          <div
            className="pointer-events-none absolute left-1/2 top-12 -translate-x-1/2 w-[520px] h-[300px] rounded-full blur-3xl opacity-45"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(56,189,248,0.34) 0%, rgba(37,99,235,0.20) 45%, transparent 75%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center">
            <FelixHeroEmblem variant="dark" size={62} />

            <h2 className="mt-8 font-passero font-normal tracking-normal text-3xl sm:text-4xl lg:text-[44px] leading-[1.12] max-w-2xl text-balance">
              Ready to build faster? Launch your personal workspace.
            </h2>

            <p className="mt-4 text-[20px] sm:text-[22px] text-[#94A3B8] max-w-xl leading-snug">
              Instant reasoning with Gemini 3.5 Flash-Lite, stateful LangGraph memory, and a distraction-free interface tuned for everyday execution.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={onLaunchWorkspace}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#38BDF8] to-[#2563EB] shadow-[0_0_32px_rgba(37,99,235,0.48)] hover:shadow-[0_0_40px_rgba(56,189,248,0.58)] hover:brightness-110 transition-all active:scale-[0.98] whitespace-nowrap"
              >
                Launch FELIX
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </button>

              <button
                type="button"
                onClick={onScrollToDemo}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium text-[#E2E8F0] bg-white/[0.05] border border-white/[0.10] hover:bg-white/[0.09] transition-all active:scale-[0.98] whitespace-nowrap"
              >
                Try Interactive Preview
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Minimalist Footer */}
      <footer className="mt-16 border-t border-black/[0.07] dark:border-white/[0.08]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#"
                className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-[#0D0E11] dark:text-white"
              >
                <FelixLogo size={24} variant="auto" />
                <span>FELIX</span>
              </a>
              <span
                className="text-slate-300 dark:text-white/15"
                aria-hidden="true"
              >
                |
              </span>
              <span className="inline-flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-[#CBD5E1]">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                All Systems Ready
              </span>
            </div>

            <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#8B94A7]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981] shrink-0" strokeWidth={1.75} />
              <span>
                Privacy-first workspace threads · One-click conversation purge · Zero ad tracking.
              </span>
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600 dark:text-[#94A3B8]"
          >
            <a
              href="#capabilities"
              className="hover:text-[#0D0E11] dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Capabilities
            </a>
            <a
              href="#architecture"
              className="hover:text-[#0D0E11] dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Architecture
            </a>
            <a
              href="#use-cases"
              className="hover:text-[#0D0E11] dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Use Cases
            </a>
            <a
              href="#shortcuts"
              className="hover:text-[#0D0E11] dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Shortcuts
            </a>
            <button
              type="button"
              onClick={onLaunchWorkspace}
              className="text-[#2563EB] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
            >
              Launch Workspace
            </button>
          </nav>
        </div>
      </footer>
    </div>
  );
};
