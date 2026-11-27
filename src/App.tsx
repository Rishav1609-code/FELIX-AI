import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Compass, X } from 'lucide-react';
import { Navbar } from './components/Navbar';
import {
  ExternalPromptRequest,
  FelixWorkspacePreview,
} from './components/FelixWorkspacePreview';
import { CapabilitiesBento } from './components/CapabilitiesBento';
import { UseCasesSection } from './components/UseCasesSection';
import { ArchitectureSection } from './components/ArchitectureSection';
import { AndroidPrototype } from './components/AndroidPrototype';
import { FooterCta } from './components/FooterCta';
import { ToastItem, ToastStack } from './components/Toast';
import {
  ConversationThread,
  INITIAL_CONVERSATIONS,
  ShortcutItem,
} from './data/felixData';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [conversations, setConversations] =
    useState<ConversationThread[]>(INITIAL_CONVERSATIONS);
  const [activeThreadId, setActiveThreadId] = useState<string>(
    INITIAL_CONVERSATIONS[0].id
  );
  const [workspaceFullscreen, setWorkspaceFullscreen] = useState(false);
  const [externalPrompt, setExternalPrompt] =
    useState<ExternalPromptRequest | null>(null);
  const [focusInputSignal, setFocusInputSignal] = useState(0);
  const [focusSearchSignal, setFocusSearchSignal] = useState(0);
  const [toggleSidebarSignal, setToggleSidebarSignal] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const previewSectionRef = useRef<HTMLDivElement>(null);

  // Sync Tailwind v4 `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Lock body scroll when fullscreen workspace modal is open
  useEffect(() => {
    if (workspaceFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [workspaceFullscreen]);

  const pushToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'info') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      pushToast(`Switched preview to ${next === 'dark' ? 'Dark Obsidian' : 'Light'} mode.`, 'info');
      return next;
    });
  }, [pushToast]);

  const scrollToWorkspaceAndFocus = useCallback(() => {
    previewSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
    setTimeout(() => {
      setFocusInputSignal((n) => n + 1);
    }, 350);
  }, []);

  const handleRunPromptInFelix = useCallback(
    (prompt: string) => {
      setExternalPrompt({ id: Date.now(), prompt });
      if (!workspaceFullscreen) {
        previewSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
      pushToast('Running prompt inside FELIX workspace.', 'action');
    },
    [workspaceFullscreen, pushToast]
  );

  const handleCreateNewChatGlobal = useCallback(() => {
    const existingEmpty = conversations.find((c) => c.messages.length === 0);
    if (existingEmpty) {
      setActiveThreadId(existingEmpty.id);
    } else {
      const fresh: ConversationThread = {
        id: `conv-${Date.now()}`,
        title: 'New Chat',
        updatedAt: 'Just now',
        messages: [],
      };
      setConversations((prev) => [fresh, ...prev]);
      setActiveThreadId(fresh.id);
    }
    if (!workspaceFullscreen) {
      scrollToWorkspaceAndFocus();
    } else {
      setFocusInputSignal((n) => n + 1);
    }
    pushToast('Started a fresh FELIX chat thread (Ctrl + K).', 'action');
  }, [conversations, workspaceFullscreen, scrollToWorkspaceAndFocus, pushToast]);

  const handleTriggerShortcut = useCallback(
    (triggerId: ShortcutItem['triggerId']) => {
      switch (triggerId) {
        case 'new-chat':
          handleCreateNewChatGlobal();
          break;
        case 'search':
          if (!workspaceFullscreen) {
            previewSectionRef.current?.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            });
          }
          setTimeout(() => setFocusSearchSignal((n) => n + 1), 240);
          pushToast('Focused sidebar conversation search (/).', 'info');
          break;
        case 'send':
          scrollToWorkspaceAndFocus();
          pushToast('Type any message and press Enter to stream.', 'info');
          break;
        case 'newline':
          scrollToWorkspaceAndFocus();
          pushToast('Use Shift + Enter inside the composer for multi-line prompts.', 'info');
          break;
        case 'sidebar':
          if (!workspaceFullscreen) {
            previewSectionRef.current?.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            });
          }
          setToggleSidebarSignal((n) => n + 1);
          pushToast('Toggled workspace sidebar (Ctrl + B).', 'info');
          break;
        case 'fullscreen':
          setWorkspaceFullscreen((prev) => !prev);
          break;
      }
    },
    [handleCreateNewChatGlobal, workspaceFullscreen, scrollToWorkspaceAndFocus, pushToast]
  );

  // Live global keyboard shortcuts matching the documented FELIX keymap
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handleCreateNewChatGlobal();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setToggleSidebarSignal((n) => n + 1);
        return;
      }

      if (e.key === '/' && !isEditable) {
        e.preventDefault();
        if (!workspaceFullscreen) {
          previewSectionRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }
        setTimeout(() => setFocusSearchSignal((n) => n + 1), 160);
        return;
      }

      if (e.key === 'Escape' && workspaceFullscreen) {
        setWorkspaceFullscreen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCreateNewChatGlobal, workspaceFullscreen]);

  return (
    <div className="relative min-h-screen bg-[#F6F7F9] dark:bg-[#0D0E11] text-[#0D0E11] dark:text-[#F4F6FA] transition-colors duration-300">
      {/* Subtle Ambient Radial Mesh Lighting (Cyan-to-Royal-Blue, strictly restrained) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div
          className="animate-ambient-slow absolute -top-40 left-1/2 -translate-x-1/2 w-[920px] h-[540px] rounded-full blur-[120px] opacity-30 dark:opacity-25"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(56,189,248,0.28) 0%, rgba(37,99,235,0.16) 45%, transparent 72%)',
          }}
        />
        <div
          className="animate-ambient-reverse absolute top-[45%] -right-48 w-[640px] h-[640px] rounded-full blur-[130px] opacity-20 dark:opacity-15"
          style={{
            background:
              'radial-gradient(circle, rgba(37,99,235,0.26) 0%, rgba(16,185,129,0.08) 55%, transparent 75%)',
          }}
        />
      </div>

      {/* Minimalist Sticky Navbar */}
      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onLaunchApp={() => setWorkspaceFullscreen(true)}
        onStartChatting={scrollToWorkspaceAndFocus}
      />

      {/* Main Content */}
      <main className="relative z-10">
        {/* Hero Section */}
        <section className="relative pt-14 sm:pt-20 pb-16 sm:pb-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-6xl text-center flex flex-col items-center"
            >
              {/* Top Pill Badge explicitly requested by brief */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-[#14161B]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.10] text-xs font-mono text-slate-700 dark:text-[#CBD5E1] shadow-xs">
                <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
                <span className="font-semibold text-[#0D0E11] dark:text-white">
                  FELIX
                </span>
                <span className="opacity-40" aria-hidden="true">
                  ·
                </span>
                <span>Gemini 3.5 Flash-Lite</span>
                <span className="opacity-40" aria-hidden="true">
                  ·
                </span>
                <span>LangGraph</span>
              </div>

              {/* Tracked Eyebrow Text */}
              <p className="mt-7 text-[11.5px] font-semibold tracking-[0.22em] uppercase text-[#2563EB] dark:text-[#38BDF8]">
                YOUR PERSONAL AI SYSTEM
              </p>

              {/* Main Headline */}
              <h1 className="mt-4 text-[clamp(2rem,4.5vw,4.1rem)] font-extrabold tracking-tight leading-[1.08] text-[#0D0E11] dark:text-white lg:whitespace-nowrap">
                <span className="font-fruktur font-normal tracking-normal">
                  Think faster. Build
                </span>{' '}
                <span className="bg-gradient-to-r from-[#38BDF8] to-[#2563EB] bg-clip-text text-transparent">
                  smarter.
                </span>
              </h1>

              {/* Subheadline */}
              <p className="mt-5 text-[21px] sm:text-[24px] leading-snug text-slate-600 dark:text-[#94A3B8] max-w-2xl text-balance">
                Powered by Gemini 3.5 Flash-Lite and stateful LangGraph workflows. Designed for instant reasoning, clean code, and distraction-free execution.
              </p>

              {/* Hero CTAs */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={() => setWorkspaceFullscreen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#38BDF8] to-[#2563EB] shadow-[0_0_28px_rgba(37,99,235,0.42)] hover:shadow-[0_0_38px_rgba(56,189,248,0.52)] hover:brightness-110 transition-all active:scale-[0.98] whitespace-nowrap"
                >
                  Open FELIX Workspace
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </button>

                <a
                  href="#capabilities"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium text-[#0D0E11] dark:text-[#E2E8F0] bg-white/80 dark:bg-[#14161B]/80 backdrop-blur-xl border border-black/[0.10] dark:border-white/[0.10] hover:border-black/20 dark:hover:border-white/20 transition-all active:scale-[0.98] whitespace-nowrap"
                >
                  <Compass className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8]" strokeWidth={1.75} />
                  Explore Workflows
                </a>
              </div>
            </motion.div>

            {/* Hero Interactive UI Preview */}
            <motion.div
              ref={previewSectionRef}
              id="workspace-preview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-14 sm:mt-16 relative"
            >
              {/* Subtle outer halo behind the interactive window */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-6 -top-8 bottom-12 rounded-[36px] blur-3xl opacity-35 dark:opacity-30"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 0%, rgba(56,189,248,0.22), rgba(37,99,235,0.12) 45%, transparent 75%)',
                }}
              />

              <div className="relative">
                <FelixWorkspacePreview
                  conversations={conversations}
                  setConversations={setConversations}
                  activeThreadId={activeThreadId}
                  setActiveThreadId={setActiveThreadId}
                  pageTheme={theme}
                  isFullscreen={false}
                  onToggleFullscreen={() => setWorkspaceFullscreen(true)}
                  externalPrompt={externalPrompt}
                  focusInputSignal={focusInputSignal}
                  focusSearchSignal={focusSearchSignal}
                  toggleSidebarSignal={toggleSidebarSignal}
                  onNotify={pushToast}
                />
              </div>

              {/* Subtle Interactive Prompt Hint Below Window */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-mono text-slate-500 dark:text-[#8B94A7]">
                <span>Interactive Live Preview</span>
                <span aria-hidden="true">·</span>
                <span>Click any launcher card or type below</span>
                <span aria-hidden="true">·</span>
                <span>Toggle Dark / Light inside the sidebar</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Core Capabilities 4-Pillar Asymmetric Bento Grid */}
        <CapabilitiesBento
          onRunPrompt={handleRunPromptInFelix}
          onNotify={pushToast}
        />

        {/* Real-World Use Cases */}
        <UseCasesSection onRunPrompt={handleRunPromptInFelix} />

        {/* Under the Hood: Gemini 3.5 Flash-Lite, LangGraph, & Keyboard Shortcuts */}
        <ArchitectureSection onTriggerShortcut={handleTriggerShortcut} />

        {/* Interactive Android App Prototype Showcase */}
        <section
          id="android-prototype"
          className="relative py-24 sm:py-28 border-t border-black/[0.06] dark:border-white/[0.06] scroll-mt-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-5">
                <p className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8] tracking-wide">
                  Android Companion · Interactive 375px Prototype
                </p>
                <h2 className="font-passero font-normal tracking-normal text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] text-[#0D0E11] dark:text-white text-balance">
                  Carry your personal AI workspace in your pocket.
                </h2>
                <p className="text-[20px] leading-snug text-slate-600 dark:text-[#94A3B8] max-w-xl">
                  The exact FELIX chat experience adapted for mobile—tap the top-left drawer button to manage conversations, switch Light/Dark appearance, or launch a prompt straight from the stacked cards.
                </p>

                <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#14161B]/80 border border-black/[0.08] dark:border-white/[0.08]">
                    <div className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8]">
                      01 · Slide-Over Drawer
                    </div>
                    <p className="mt-1.5 text-[17px] leading-snug text-slate-600 dark:text-[#94A3B8]">
                      Tap the top-left panel icon to create new chats, search threads, rename, or toggle Light and Dark mode.
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#14161B]/80 border border-black/[0.08] dark:border-white/[0.08]">
                    <div className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8]">
                      02 · Live Mobile Composer
                    </div>
                    <p className="mt-1.5 text-[17px] leading-snug text-slate-600 dark:text-[#94A3B8]">
                      Tap Explain, Build, Compare, or Create—or type in Message FELIX...—to stream answers right inside the phone.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 flex justify-center">
                <AndroidPrototype onNotify={pushToast} />
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA & Minimalist Footer */}
        <FooterCta
          onLaunchWorkspace={() => setWorkspaceFullscreen(true)}
          onScrollToDemo={scrollToWorkspaceAndFocus}
        />
      </main>

      {/* Fullscreen Interactive FELIX Workspace Overlay */}
      <AnimatePresence>
        {workspaceFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md p-0 sm:p-4 lg:p-6 flex items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-label="FELIX AI Workspace"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full h-full max-w-[1440px] sm:rounded-2xl overflow-hidden border border-white/[0.12] shadow-[0_32px_100px_rgba(0,0,0,0.75)]"
            >
              <FelixWorkspacePreview
                conversations={conversations}
                setConversations={setConversations}
                activeThreadId={activeThreadId}
                setActiveThreadId={setActiveThreadId}
                pageTheme={theme}
                isFullscreen={true}
                onToggleFullscreen={() => setWorkspaceFullscreen(false)}
                externalPrompt={externalPrompt}
                focusInputSignal={focusInputSignal}
                focusSearchSignal={focusSearchSignal}
                toggleSidebarSignal={toggleSidebarSignal}
                onNotify={pushToast}
              />

              {/* Subtle Floating Esc Hint on Desktop */}
              <button
                type="button"
                onClick={() => setWorkspaceFullscreen(false)}
                aria-label="Close fullscreen workspace"
                className="sm:hidden fixed top-3 right-3 z-50 p-2 rounded-full bg-black/60 text-white border border-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Toast Stack */}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
