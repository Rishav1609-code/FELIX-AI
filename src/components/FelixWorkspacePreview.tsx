import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  Trash2,
  Pencil,
  Check,
  X,
  Info,
  Code2,
  ListFilter,
  Wand2,
  Send,
  Copy,
  Maximize2,
  Minimize2,
  PanelLeftOpen,
  RotateCcw,
} from 'lucide-react';
import { FelixLogo, FelixHeroEmblem } from './FelixLogo';
import {
  ChatMessage,
  ConversationThread,
  PROMPT_LAUNCHER_CARDS,
  PromptCategoryId,
  generateSimulatedResponse,
} from '../data/felixData';

export interface ExternalPromptRequest {
  id: number;
  prompt: string;
}

interface FelixWorkspacePreviewProps {
  conversations: ConversationThread[];
  setConversations: React.Dispatch<React.SetStateAction<ConversationThread[]>>;
  activeThreadId: string;
  setActiveThreadId: React.Dispatch<React.SetStateAction<string>>;
  pageTheme: 'dark' | 'light';
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  externalPrompt?: ExternalPromptRequest | null;
  focusInputSignal?: number;
  focusSearchSignal?: number;
  toggleSidebarSignal?: number;
  onNotify?: (message: string, tone?: 'info' | 'success' | 'action') => void;
}

const CARD_ICONS: Record<PromptCategoryId, React.ReactNode> = {
  explain: <Info className="w-4 h-4" strokeWidth={1.75} />,
  build: <Code2 className="w-4 h-4" strokeWidth={1.75} />,
  compare: <ListFilter className="w-4 h-4" strokeWidth={1.75} />,
  create: <Wand2 className="w-4 h-4" strokeWidth={1.75} />,
};

export const FelixWorkspacePreview: React.FC<FelixWorkspacePreviewProps> = ({
  conversations,
  setConversations,
  activeThreadId,
  setActiveThreadId,
  pageTheme,
  isFullscreen = false,
  onToggleFullscreen,
  externalPrompt,
  focusInputSignal = 0,
  focusSearchSignal = 0,
  toggleSidebarSignal = 0,
  onNotify,
}) => {
  const [localTheme, setLocalTheme] = useState<'dark' | 'light'>(pageTheme);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingStepIndex, setStreamingStepIndex] = useState(0);
  const [activeGraphSteps, setActiveGraphSteps] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const streamTimerRef = useRef<number | null>(null);
  const lastExternalIdRef = useRef<number>(0);

  // Sync local preview theme when page theme changes
  useEffect(() => {
    setLocalTheme(pageTheme);
  }, [pageTheme]);

  // Respond to external focus signals
  useEffect(() => {
    if (focusInputSignal > 0) {
      inputRef.current?.focus();
    }
  }, [focusInputSignal]);

  useEffect(() => {
    if (focusSearchSignal > 0) {
      setSidebarOpen(true);
      setTimeout(() => searchRef.current?.focus(), 60);
    }
  }, [focusSearchSignal]);

  useEffect(() => {
    if (toggleSidebarSignal > 0) {
      setSidebarOpen((prev) => !prev);
    }
  }, [toggleSidebarSignal]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (streamTimerRef.current) {
        window.clearInterval(streamTimerRef.current);
      }
    };
  }, []);

  const activeThread =
    conversations.find((c) => c.id === activeThreadId) || conversations[0];

  const filteredConversations = conversations.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.title.toLowerCase().includes(q) ||
      c.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  useEffect(() => {
    if (activeThread && activeThread.messages.length > 0) {
      scrollToBottom();
    }
  }, [activeThread?.messages.length, isStreaming]);

  const handleCreateNewChat = () => {
    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
      setIsStreaming(false);
    }
    const existingEmpty = conversations.find((c) => c.messages.length === 0);
    if (existingEmpty) {
      setActiveThreadId(existingEmpty.id);
      inputRef.current?.focus();
      return;
    }
    const newId = `conv-${Date.now()}`;
    const newThread: ConversationThread = {
      id: newId,
      title: 'New Chat',
      updatedAt: 'Just now',
      messages: [],
    };
    setConversations((prev) => [newThread, ...prev]);
    setActiveThreadId(newId);
    setInputValue('');
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleSendPrompt = (rawText?: string, forceNewThread = false) => {
    const text = (rawText ?? inputValue).trim();
    if (!text || isStreaming) return;

    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
    }

    let targetThreadId = activeThread?.id;

    if (forceNewThread || !targetThreadId) {
      const freshId = `conv-${Date.now()}`;
      const shortTitle = text.length > 34 ? `${text.slice(0, 34).trim()}...` : text;
      const freshThread: ConversationThread = {
        id: freshId,
        title: shortTitle,
        updatedAt: 'Just now',
        messages: [],
      };
      setConversations((prev) => [freshThread, ...prev]);
      setActiveThreadId(freshId);
      targetThreadId = freshId;
    }

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: nowLabel,
    };

    const assistantId = `a-${Date.now() + 1}`;
    const simulated = generateSimulatedResponse(text);

    const placeholderAssistant: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      graphSteps: simulated.graphSteps,
      latencyMs: simulated.latencyMs,
      tokensPerSec: simulated.tokensPerSec,
      timestamp: nowLabel,
    };

    setConversations((prev) =>
      prev.map((thread) => {
        if (thread.id !== targetThreadId) return thread;
        const shouldRetitle = thread.messages.length === 0 || thread.title === 'New Chat';
        const derivedTitle =
          text.length > 32 ? `${text.slice(0, 32).trim()}...` : text;
        return {
          ...thread,
          title: shouldRetitle ? derivedTitle : thread.title,
          updatedAt: 'Just now',
          messages: [...thread.messages, userMsg, placeholderAssistant],
        };
      })
    );

    setInputValue('');
    setIsStreaming(true);
    setActiveGraphSteps(simulated.graphSteps);
    setStreamingStepIndex(0);

    // Progressive LangGraph node progression + crisp token streaming
    const words = simulated.content.split(' ');
    let cursor = 0;
    let ticks = 0;

    streamTimerRef.current = window.setInterval(() => {
      ticks += 1;
      if (ticks === 4) setStreamingStepIndex(1);
      if (ticks === 9) setStreamingStepIndex(2);

      // Stream 3 words per tick (~24ms) for snappy Gemini Flash-Lite feel
      cursor = Math.min(words.length, cursor + 3);
      const partial = words.slice(0, cursor).join(' ');
      const done = cursor >= words.length;

      setConversations((prev) =>
        prev.map((thread) => {
          if (thread.id !== targetThreadId) return thread;
          return {
            ...thread,
            messages: thread.messages.map((m) => {
              if (m.id !== assistantId) return m;
              return {
                ...m,
                content: partial,
                codeBlock: done ? simulated.codeBlock : undefined,
                table: done ? simulated.table : undefined,
              };
            }),
          };
        })
      );

      if (done && streamTimerRef.current) {
        window.clearInterval(streamTimerRef.current);
        streamTimerRef.current = null;
        setIsStreaming(false);
        setStreamingStepIndex(simulated.graphSteps.length);
      }
    }, 24);
  };

  // Triggered when user clicks "Try in FELIX" from Bento/Use Cases sections
  useEffect(() => {
    if (externalPrompt && externalPrompt.id !== lastExternalIdRef.current) {
      lastExternalIdRef.current = externalPrompt.id;
      handleSendPrompt(externalPrompt.prompt, true);
    }
  }, [externalPrompt]);

  const handleDeleteThread = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = conversations.filter((c) => c.id !== id);
    if (remaining.length === 0) {
      const fresh: ConversationThread = {
        id: `conv-${Date.now()}`,
        title: 'New Chat',
        updatedAt: 'Just now',
        messages: [],
      };
      setConversations([fresh]);
      setActiveThreadId(fresh.id);
    } else {
      setConversations(remaining);
      if (activeThreadId === id) {
        setActiveThreadId(remaining[0].id);
      }
    }
    onNotify?.('Conversation removed from workspace.', 'info');
  };

  const handleClearCurrentThread = () => {
    if (!activeThread || activeThread.messages.length === 0) {
      onNotify?.('Workspace thread is already clean.', 'info');
      return;
    }
    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
      setIsStreaming(false);
    }
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeThread.id
          ? { ...c, title: 'New Chat', messages: [], updatedAt: 'Just now' }
          : c
      )
    );
    onNotify?.('Cleared active conversation thread.', 'info');
  };

  const handleStartRename = (thread: ConversationThread, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(thread.id);
    setEditingTitle(thread.title);
  };

  const handleCommitRename = (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, title: trimmed } : c))
      );
    }
    setEditingId(null);
  };

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedId(id);
    onNotify?.('Snippet copied to clipboard.', 'success');
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
  };

  const isDark = localTheme === 'dark';

  // Scoped light/dark palette tokens inside the interactive preview
  const shellBg = isDark
    ? 'bg-[#0B0C10] text-[#F1F5F9] border-white/[0.10]'
    : 'bg-[#F7F8FA] text-[#0D0E11] border-black/[0.09]';
  const sidebarBg = isDark
    ? 'bg-[#0E1015] border-white/[0.07]'
    : 'bg-white border-black/[0.07]';
  const mutedText = isDark ? 'text-[#8B94A7]' : 'text-[#64748B]';
  const subtleSurface = isDark
    ? 'bg-[#14171F] border-white/[0.08]'
    : 'bg-white border-black/[0.08]';
  const subtleHover = isDark ? 'hover:bg-white/[0.05]' : 'hover:bg-black/[0.04]';
  const kbdStyle = isDark
    ? 'bg-white/[0.05] border-white/[0.10] text-[#94A3B8]'
    : 'bg-black/[0.03] border-black/[0.10] text-[#64748B]';

  return (
    <div
      className={`relative flex w-full overflow-hidden transition-colors duration-300 ${
        isFullscreen
          ? 'h-full rounded-none border-0'
          : 'h-[620px] sm:h-[660px] rounded-2xl border shadow-[0_28px_80px_-20px_rgba(0,0,0,0.65)]'
      } ${shellBg}`}
    >
      {/* Subtle internal radial glow matching the real FELIX canvas */}
      <div
        className="pointer-events-none absolute top-[-18%] right-[12%] w-[420px] h-[420px] rounded-full blur-3xl opacity-30 transition-opacity duration-500"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(56,189,248,0.16) 0%, rgba(37,99,235,0.06) 45%, transparent 72%)'
            : 'radial-gradient(circle, rgba(56,189,248,0.15) 0%, rgba(16,185,129,0.06) 45%, transparent 72%)',
        }}
      />

      {/* Collapsible Left Sidebar */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.aside
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-20 flex flex-col w-[240px] sm:w-[258px] shrink-0 border-r ${sidebarBg} ${
              isFullscreen ? '' : 'hidden md:flex'
            }`}
          >
            {/* Sidebar Brand Header */}
            <div className="flex items-center justify-between px-4 pt-4 pb-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FelixLogo size={30} variant={localTheme} />
                <div className="min-w-0">
                  <div className="text-[13px] font-bold tracking-tight leading-tight">
                    FELIX
                  </div>
                  <div className={`text-[11px] leading-tight ${mutedText}`}>
                    AI assistant
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Collapse sidebar"
                title="Collapse sidebar (Ctrl + B)"
                className={`p-1.5 rounded-lg transition-colors ${mutedText} ${subtleHover}`}
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            {/* + New Chat Button */}
            <div className="px-3 pb-2.5">
              <button
                type="button"
                onClick={handleCreateNewChat}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-[13px] font-medium transition-all active:scale-[0.985] ${
                  isDark
                    ? 'bg-white/[0.03] border-white/[0.16] hover:border-[#38BDF8]/50 hover:bg-white/[0.06] text-white'
                    : 'bg-white border-black/[0.12] hover:border-[#2563EB]/45 hover:bg-black/[0.02] text-[#0D0E11]'
                }`}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <Plus className="w-4 h-4 text-[#38BDF8]" strokeWidth={2} />
                  New chat
                </span>
                <kbd
                  className={`px-1.5 py-0.5 text-[10px] font-mono rounded border ${kbdStyle}`}
                >
                  Ctrl K
                </kbd>
              </button>
            </div>

            {/* Search Chats Input */}
            <div className="px-3 pb-4">
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-[12.5px] transition-colors ${
                  isDark
                    ? 'bg-white/[0.025] border-white/[0.07] focus-within:border-[#38BDF8]/40'
                    : 'bg-[#F4F5F7] border-black/[0.07] focus-within:border-[#2563EB]/40'
                }`}
              >
                <Search className={`w-3.5 h-3.5 shrink-0 ${mutedText}`} strokeWidth={1.75} />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chats"
                  className="w-full bg-transparent outline-none text-[12.5px] placeholder:text-[#7C8598]"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className={`${mutedText} hover:text-current`}
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                ) : (
                  <kbd
                    className={`px-1.5 py-0.5 text-[10px] font-mono rounded border shrink-0 ${kbdStyle}`}
                  >
                    /
                  </kbd>
                )}
              </div>
            </div>

            {/* Conversations Header */}
            <div className="flex items-center justify-between px-4 pb-2">
              <span className={`text-[10.5px] font-semibold tracking-[0.12em] uppercase ${mutedText}`}>
                CONVERSATIONS
              </span>
              <span className={`text-[11px] font-mono tabular-nums ${mutedText}`}>
                {filteredConversations.length}
              </span>
            </div>

            {/* Conversations List */}
            <div className="flex-1 overflow-y-auto px-2.5 space-y-1 felix-scroll">
              {filteredConversations.length === 0 ? (
                <div className={`px-3 py-6 text-center text-xs ${mutedText}`}>
                  No matching conversations
                </div>
              ) : (
                filteredConversations.map((thread) => {
                  const isActive = thread.id === activeThread?.id;
                  const isEditing = editingId === thread.id;
                  return (
                    <div
                      key={thread.id}
                      onClick={() => !isEditing && setActiveThreadId(thread.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !isEditing) setActiveThreadId(thread.id);
                      }}
                      className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[12.5px] cursor-pointer transition-colors ${
                        isActive
                          ? isDark
                            ? 'bg-white/[0.08] text-white border border-white/[0.09]'
                            : 'bg-[#ECEFF4] text-[#0D0E11] border border-black/[0.07]'
                          : `${mutedText} border border-transparent ${subtleHover}`
                      }`}
                    >
                      {isEditing ? (
                        <div className="flex items-center gap-1.5 flex-1 min-w-0">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleCommitRename(thread.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            autoFocus
                            className="w-full bg-transparent border-b border-[#38BDF8] outline-none text-[12.5px] py-0.5"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCommitRename(thread.id);
                            }}
                            aria-label="Save title"
                            className="p-0.5 text-[#10B981]"
                          >
                            <Check className="w-3.5 h-3.5" strokeWidth={2} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="truncate font-medium">{thread.title}</span>
                          <div
                            className={`flex items-center gap-1 shrink-0 transition-opacity ${
                              isActive
                                ? 'opacity-85'
                                : 'opacity-0 group-hover:opacity-85'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={(e) => handleStartRename(thread, e)}
                              aria-label="Rename conversation"
                              className={`p-1 rounded-md transition-colors ${subtleHover}`}
                            >
                              <Pencil className="w-3 h-3" strokeWidth={1.75} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteThread(thread.id, e)}
                              aria-label="Delete conversation"
                              className={`p-1 rounded-md transition-colors hover:text-rose-400`}
                            >
                              <Trash2 className="w-3 h-3" strokeWidth={1.75} />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Sidebar Footer */}
            <div
              className={`mt-auto border-t px-3 py-3 space-y-2.5 ${
                isDark ? 'border-white/[0.07]' : 'border-black/[0.07]'
              }`}
            >
              <button
                type="button"
                onClick={() => setLocalTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[12.5px] transition-colors ${subtleHover}`}
              >
                <span className="flex items-center gap-2 font-medium">
                  {isDark ? (
                    <Moon className="w-3.5 h-3.5 text-[#38BDF8]" strokeWidth={1.75} />
                  ) : (
                    <Sun className="w-3.5 h-3.5 text-[#2563EB]" strokeWidth={1.75} />
                  )}
                  Appearance
                </span>
                <span className={`text-[12px] ${mutedText}`}>
                  {isDark ? 'Dark' : 'Light'}
                </span>
              </button>

              <div className="flex items-center justify-between px-2 pt-0.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FelixLogo size={26} variant={localTheme} />
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-bold leading-tight truncate">
                      FELIX AI
                    </div>
                    <div className={`text-[10px] font-mono truncate ${mutedText}`}>
                      Gemini 3.5 Flash-Lite · LangGraph
                    </div>
                  </div>
                </div>
                <span
                  className="w-2 h-2 rounded-full bg-[#10B981] shrink-0"
                  title="Engine Ready"
                />
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Workspace Canvas */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Workspace Top Bar */}
        <div
          className={`flex items-center justify-between px-4 sm:px-5 py-3 border-b ${
            isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Expand sidebar"
                title="Expand sidebar (Ctrl + B)"
                className={`p-1.5 rounded-lg transition-colors ${mutedText} ${subtleHover}`}
              >
                <PanelLeftOpen className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )}
            <div
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[12px] truncate ${
                isDark
                  ? 'bg-white/[0.03] border-white/[0.09] text-white/90'
                  : 'bg-white border-black/[0.08] text-[#0D0E11]'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />
              <span className="font-semibold tracking-tight">FELIX</span>
              <span className={mutedText} aria-hidden="true">
                ·
              </span>
              <span className={`font-mono text-[11px] truncate ${mutedText}`}>
                Gemini 3.5 Flash-Lite
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setLocalTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle workspace appearance"
              title={`Switch workspace to ${isDark ? 'light' : 'dark'} mode`}
              className={`p-2 rounded-lg transition-colors ${mutedText} ${subtleHover}`}
            >
              {isDark ? (
                <Sun className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>
            <button
              type="button"
              onClick={handleClearCurrentThread}
              aria-label="Clear active chat"
              title="Clear active conversation"
              className={`p-2 rounded-lg transition-colors ${mutedText} ${subtleHover}`}
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.75} />
            </button>
            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Expand fullscreen'}
                title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Expand workspace'}
                className={`p-2 rounded-lg transition-colors ${mutedText} ${subtleHover}`}
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" strokeWidth={1.75} />
                ) : (
                  <Maximize2 className="w-4 h-4" strokeWidth={1.75} />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Workspace Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 felix-scroll flex flex-col">
          {!activeThread || activeThread.messages.length === 0 ? (
            /* Signature Empty State & 4-Card Prompt Launcher Grid */
            <div className="my-auto mx-auto w-full max-w-[660px] flex flex-col items-center text-center py-2">
              <FelixHeroEmblem variant={localTheme} size={56} />

              <p
                className={`mt-5 text-[10.5px] font-semibold tracking-[0.18em] uppercase ${mutedText}`}
              >
                YOUR PERSONAL AI SYSTEM
              </p>

              <h3 className="mt-2.5 font-passero font-normal tracking-normal text-3xl sm:text-[42px] leading-[1.1]">
                What are we building
                <span className="block bg-gradient-to-r from-[#38BDF8] to-[#2563EB] bg-clip-text text-transparent">
                  today?
                </span>
              </h3>

              <p className={`mt-3 text-[13.5px] sm:text-[14.5px] max-w-md ${mutedText}`}>
                Ask FELIX to think, research, write, explain, or build with you.
              </p>

              {/* 4-Card Prompt Launcher Grid */}
              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left">
                {PROMPT_LAUNCHER_CARDS.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleSendPrompt(card.samplePrompt)}
                    className={`group text-left flex items-center justify-between gap-3 p-3.5 rounded-xl border transition-all duration-200 active:scale-[0.985] ${
                      isDark
                        ? 'bg-[#12151C]/90 border-white/[0.08] hover:border-[#38BDF8]/40 hover:bg-[#171B24]'
                        : 'bg-white border-black/[0.08] hover:border-[#2563EB]/35 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`inline-flex items-center justify-center w-9 h-9 rounded-lg shrink-0 transition-colors ${
                          isDark
                            ? 'bg-white/[0.05] text-[#38BDF8] group-hover:bg-[#38BDF8]/15'
                            : 'bg-[#EEF4FF] text-[#2563EB] group-hover:bg-[#DBEAFE]'
                        }`}
                      >
                        {CARD_ICONS[card.id]}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold leading-tight">
                          {card.title}
                        </div>
                        <div className={`text-[12px] truncate mt-0.5 ${mutedText}`}>
                          {card.subtitle}
                        </div>
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${mutedText}`}
                      strokeWidth={1.75}
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Active Conversation Thread */
            <div className="mx-auto w-full max-w-[700px] space-y-5 pb-4">
              {activeThread.messages.map((msg, idx) => {
                const isLastAssistant =
                  msg.role === 'assistant' && idx === activeThread.messages.length - 1;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <div
                        className={`max-w-[82%] px-4 py-3 rounded-2xl rounded-br-md text-[13.5px] leading-relaxed ${
                          isDark
                            ? 'bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white'
                            : 'bg-[#0D0E11] text-white'
                        }`}
                      >
                        {msg.content}
                      </div>
                    ) : (
                      <div className="w-full flex items-start gap-3">
                        <FelixLogo size={28} variant={localTheme} className="mt-0.5" />
                        <div className="flex-1 min-w-0 space-y-2.5">
                          {/* Quiet inline LangGraph step trail */}
                          {msg.graphSteps && msg.graphSteps.length > 0 && (
                            <div
                              className={`flex flex-wrap items-center gap-1.5 text-[11px] font-mono ${mutedText}`}
                            >
                              {msg.graphSteps.map((step, sIdx) => {
                                const stepActive =
                                  isLastAssistant && isStreaming
                                    ? sIdx <= streamingStepIndex
                                    : true;
                                return (
                                  <React.Fragment key={step}>
                                    <span
                                      className={
                                        stepActive
                                          ? isDark
                                            ? 'text-[#38BDF8]'
                                            : 'text-[#2563EB]'
                                          : 'opacity-40'
                                      }
                                    >
                                      {step}
                                    </span>
                                    {sIdx < msg.graphSteps!.length - 1 && (
                                      <span aria-hidden="true" className="opacity-45">
                                        →
                                      </span>
                                    )}
                                  </React.Fragment>
                                );
                              })}
                            </div>
                          )}

                          {/* Main Prose Body */}
                          <div className="text-[13.5px] leading-[1.65] whitespace-pre-line">
                            {msg.content}
                            {isLastAssistant && isStreaming && (
                              <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-[#38BDF8] animate-pulse" />
                            )}
                          </div>

                          {/* Code Block if present */}
                          {msg.codeBlock && (
                            <div
                              className={`rounded-xl border overflow-hidden ${
                                isDark
                                  ? 'bg-[#0A0C10] border-white/[0.09]'
                                  : 'bg-[#0F1218] border-black/[0.12] text-[#E2E8F0]'
                              }`}
                            >
                              <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/[0.08] text-[11px] font-mono text-[#94A3B8]">
                                <span>{msg.codeBlock.filename}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyCode(msg.codeBlock!.code, msg.id)
                                  }
                                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                                >
                                  {copiedId === msg.id ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-[#10B981]" />
                                      Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      Copy
                                    </>
                                  )}
                                </button>
                              </div>
                              <pre className="p-3.5 text-[12px] font-mono leading-relaxed overflow-x-auto text-[#E2E8F0]">
                                <code>{msg.codeBlock.code}</code>
                              </pre>
                            </div>
                          )}

                          {/* Structured Comparison Table if present */}
                          {msg.table && (
                            <div
                              className={`rounded-xl border overflow-x-auto ${subtleSurface}`}
                            >
                              <table className="w-full text-left text-[12px] border-collapse">
                                <thead>
                                  <tr
                                    className={`border-b ${
                                      isDark
                                        ? 'border-white/[0.08] bg-white/[0.02]'
                                        : 'border-black/[0.08] bg-black/[0.02]'
                                    }`}
                                  >
                                    {msg.table.headers.map((h) => (
                                      <th
                                        key={h}
                                        className="px-3.5 py-2.5 font-semibold whitespace-nowrap"
                                      >
                                        {h}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {msg.table.rows.map((row, rIdx) => (
                                    <tr
                                      key={rIdx}
                                      className={`border-b last:border-b-0 ${
                                        isDark
                                          ? 'border-white/[0.06]'
                                          : 'border-black/[0.06]'
                                      }`}
                                    >
                                      {row.map((cell, cIdx) => (
                                        <td
                                          key={cIdx}
                                          className={`px-3.5 py-2.5 ${
                                            cIdx === 0 ? 'font-medium' : mutedText
                                          }`}
                                        >
                                          {cell}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}

                          {/* Unboxed Metadata Footer */}
                          {!(isLastAssistant && isStreaming) && (
                            <div
                              className={`flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono tabular-nums ${mutedText}`}
                            >
                              <span>
                                Gemini 3.5 Flash-Lite · {msg.latencyMs ?? 121}ms TTFT ·{' '}
                                {msg.tokensPerSec ?? 258} tok/s
                              </span>
                              <button
                                type="button"
                                onClick={handleCreateNewChat}
                                className="inline-flex items-center gap-1 hover:text-[#38BDF8] transition-colors"
                              >
                                <RotateCcw className="w-3 h-3" strokeWidth={1.75} />
                                New thread
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Bottom Prompt Composer */}
        <div className="px-4 sm:px-8 pb-4 pt-2">
          <div
            className={`mx-auto max-w-[700px] rounded-2xl border transition-colors ${
              isDark
                ? 'bg-[#12151C]/95 border-white/[0.11] focus-within:border-[#38BDF8]/45'
                : 'bg-white border-black/[0.12] focus-within:border-[#2563EB]/45 shadow-[0_6px_24px_rgba(15,23,42,0.06)]'
            }`}
          >
            {/* Composer Status Micro-bar */}
            <div
              className={`flex items-center justify-between px-4 py-2 border-b text-[11px] ${
                isDark ? 'border-white/[0.06]' : 'border-black/[0.05]'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                <span className={`font-medium ${mutedText}`}>
                  {isStreaming
                    ? `Streaming · ${activeGraphSteps[Math.min(streamingStepIndex, activeGraphSteps.length - 1)] || 'Reasoning'}`
                    : 'Ready'}
                </span>
              </div>
              <div className={`hidden sm:flex items-center gap-1.5 text-[10.5px] ${mutedText}`}>
                <kbd className={`px-1.5 py-0.5 font-mono rounded border ${kbdStyle}`}>
                  Enter
                </kbd>
                <span>send</span>
                <span aria-hidden="true">·</span>
                <kbd className={`px-1.5 py-0.5 font-mono rounded border ${kbdStyle}`}>
                  Shift Enter
                </kbd>
                <span>new line</span>
              </div>
            </div>

            {/* Textarea + Send Action */}
            <div className="flex items-end gap-2 px-4 py-2.5">
              <textarea
                ref={inputRef}
                rows={1}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendPrompt();
                  }
                }}
                placeholder="Message FELIX..."
                className="flex-1 resize-none bg-transparent outline-none text-[13.5px] leading-relaxed py-1.5 max-h-28 placeholder:text-[#7C8598]"
              />
              <button
                type="button"
                onClick={() => handleSendPrompt()}
                disabled={!inputValue.trim() || isStreaming}
                aria-label="Send message"
                className={`inline-flex items-center justify-center w-9 h-9 rounded-xl shrink-0 transition-all active:scale-95 ${
                  inputValue.trim() && !isStreaming
                    ? 'bg-gradient-to-r from-[#38BDF8] to-[#2563EB] text-white shadow-[0_4px_16px_rgba(37,99,235,0.45)] hover:brightness-110'
                    : isDark
                    ? 'bg-white/[0.06] text-[#64748B] cursor-not-allowed'
                    : 'bg-black/[0.06] text-[#94A3B8] cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <p className={`mt-2 text-center text-[11px] ${mutedText}`}>
            FELIX can make mistakes. Verify important information.
          </p>
        </div>
      </div>
    </div>
  );
};
