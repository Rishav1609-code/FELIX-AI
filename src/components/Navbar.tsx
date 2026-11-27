import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Sun, Menu, X, ArrowUpRight } from 'lucide-react';
import { FelixLogo } from './FelixLogo';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onLaunchApp: () => void;
  onStartChatting: () => void;
}

const NAV_LINKS = [
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Architecture', href: '#architecture' },
  { label: 'Use Cases', href: '#use-cases' },
  { label: 'Shortcuts', href: '#shortcuts' },
];

export const Navbar: React.FC<NavbarProps> = ({
  theme,
  onToggleTheme,
  onLaunchApp,
  onStartChatting,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-3 sm:top-4 z-40 w-full px-3 sm:px-6 lg:px-8 pointer-events-none">
      <div className="mx-auto max-w-7xl pointer-events-auto">
        {/* Floating Curved Liquid-Glass Capsule Bar */}
        <div className="relative overflow-hidden h-16 px-3.5 sm:px-5 rounded-full backdrop-blur-2xl backdrop-saturate-150 bg-white/[0.45] dark:bg-white/[0.06] border border-white/60 dark:border-white/[0.18] shadow-[0_18px_48px_-12px_rgba(15,23,42,0.18),inset_0_1px_1px_rgba(255,255,255,0.85),inset_0_-1px_1px_rgba(15,23,42,0.06)] dark:shadow-[0_20px_54px_-12px_rgba(0,0,0,0.75),inset_0_1px_1px_rgba(255,255,255,0.22),inset_0_-1px_1px_rgba(0,0,0,0.35)] flex items-center justify-between gap-4 transition-all duration-300">
          {/* Frosted Glass Gloss Sheen & Specular Rim Reflections */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/[0.35] via-white/[0.06] to-transparent dark:from-white/[0.11] dark:via-white/[0.02] dark:to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/90 dark:via-white/45 to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 bottom-0 h-px bg-gradient-to-r from-transparent via-[#38BDF8]/35 to-transparent"
          />

          {/* Left: Official F logo + FELIX wordmark */}
          <a
            href="#"
            className="relative z-10 inline-flex items-center gap-2.5 pl-1 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] rounded-full"
          >
            <FelixLogo size={34} variant="auto" />
            <span className="font-passero font-normal tracking-wide text-[19px] text-[#0D0E11] dark:text-white">
              FELIX
            </span>
          </a>

          {/* Center: Nested Curved Frosted-Glass Navigation Pill */}
          <nav
            aria-label="Primary navigation"
            className="relative z-10 hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full bg-white/40 dark:bg-white/[0.07] border border-white/55 dark:border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-4 py-1.5 rounded-full text-[17px] font-semibold leading-none text-slate-800 dark:text-white/90 hover:text-[#0D0E11] dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/[0.14] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] transition-all whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right: Curved Pill Theme Toggle, Launch App, and Start Chatting CTA */}
          <div className="relative z-10 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Preview ${theme === 'dark' ? 'Light' : 'Dark'} theme`}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/60 dark:border-white/[0.16] bg-white/45 dark:bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-xl text-slate-700 dark:text-[#E2E8F0] hover:bg-white/70 dark:hover:bg-white/[0.14] hover:text-[#0D0E11] dark:hover:text-white transition-all active:scale-95"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>

            <button
              type="button"
              onClick={onLaunchApp}
              className="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/60 dark:border-white/[0.16] bg-white/45 dark:bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-xl hover:bg-white/75 dark:hover:bg-white/[0.15] text-[16px] font-semibold leading-none text-[#0D0E11] dark:text-[#F8FAFC] transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              Launch App
              <ArrowUpRight className="w-3.5 h-3.5 opacity-80" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={onStartChatting}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-[16px] font-semibold leading-none text-white bg-gradient-to-r from-[#38BDF8] to-[#2563EB] border border-white/25 shadow-[0_0_26px_rgba(37,99,235,0.45),inset_0_1px_0_rgba(255,255,255,0.35)] hover:shadow-[0_0_34px_rgba(56,189,248,0.58),inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-110 transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              Start Chatting
              <ArrowUpRight className="w-4 h-4" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle mobile menu"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/60 dark:border-white/[0.16] bg-white/45 dark:bg-white/[0.07] backdrop-blur-xl text-slate-700 dark:text-slate-200"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <Menu className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        {/* Floating Curved Mobile Navigation Glass Card */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden mt-2.5 rounded-3xl border border-white/60 dark:border-white/[0.16] bg-white/75 dark:bg-[#14171F]/70 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_22px_54px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] p-4 space-y-1.5"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-2.5 rounded-full text-[18px] font-semibold text-slate-700 dark:text-slate-100 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLaunchApp();
                }}
                className="w-full mt-2 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full border border-black/[0.10] dark:border-white/[0.14] text-[17px] font-semibold text-[#0D0E11] dark:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.08]"
              >
                Launch App
                <ArrowUpRight className="w-4 h-4 opacity-75" strokeWidth={1.75} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
