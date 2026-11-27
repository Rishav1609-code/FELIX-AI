import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PanelLeftOpen,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  Trash2,
  Plus,
  Search,
  Pencil,
  Check,
  X,
  Info,
  Code2,
  ListFilter,
  Wand2,
  Send,
  Copy,
  RotateCcw,
} from 'lucide-react';
import { FelixHeroEmblem, FelixLogo } from './FelixLogo';
import {
  ChatMessage,
  ConversationThread,
  INITIAL_CONVERSATIONS,
  PROMPT_LAUNCHER_CARDS,
  PromptCategoryId,
  generateSimulatedResponse,
} from '../data/felixData';

const CARD_ICONS: Record<PromptCategoryId, React.ReactNode> = {
  explain: <Info className="w-4 h-4" strokeWidth={1.75} />,
  build: <Code2 className="w-4 h-4" strokeWidth={1.75} />,
  compare: <ListFilter className="w-4 h-4" strokeWidth={1.75} />,
  create: <Wand2 className="w-4 h-4" strokeWidth={1.75} />,
};

interface AndroidPrototypeProps {
  onNotify?: (message: string, tone?: 'info' | 'success' | 'action') => void;
}

export const AndroidPrototype: React.FC<AndroidPrototypeProps> = ({ onNotify }) => {
  const [phoneTheme, setPhoneTheme] = useState<'light' | 'dark'>('light');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [conversations, setConversations] =
    useState<ConversationThread[]>(INITIAL_CONVERSATIONS);
  const [activeThreadId, setActiveThreadId] = useState<string>(
    INITIAL_CONVERSATIONS[0].id
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingStepIndex, setStreamingStepIndex] = useState(0);
  const [activeGraphSteps, setActiveGraphSteps] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const streamTimerRef = useRef<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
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

  useEffect(() => {
    if (activeThread && activeThread.messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeThread?.messages.length, isStreaming]);

  const handleNewChat = () => {
    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
      setIsStreaming(false);
    }
    const existingEmpty = conversations.find((c) => c.messages.length === 0);
    if (existingEmpty) {
      setActiveThreadId(existingEmpty.id);
      setDrawerOpen(false);
      setTimeout(() => inputRef.current?.focus(), 120);
      return;
    }
    const newId = `mob-conv-${Date.now()}`;
    const fresh: ConversationThread = {
      id: newId,
      title: 'New Chat',
      updatedAt: 'Just now',
      messages: [],
    };
    setConversations((prev) => [fresh, ...prev]);
    setActiveThreadId(newId);
    setInputValue('');
    setDrawerOpen(false);
    setTimeout(() => inputRef.current?.focus(), 120);
  };

  const handleSendPrompt = (rawText?: string) => {
    const text = (rawText ?? inputValue).trim();
    if (!text || isStreaming || !activeThread) return;

    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
    }

    const targetThreadId = activeThread.id;
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `mob-u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: nowLabel,
    };

    const assistantId = `mob-a-${Date.now() + 1}`;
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
          text.length > 28 ? `${text.slice(0, 28).trim()}...` : text;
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

    const words = simulated.content.split(' ');
    let cursor = 0;
    let ticks = 0;

    streamTimerRef.current = window.setInterval(() => {
      ticks += 1;
      if (ticks === 4) setStreamingStepIndex(1);
      if (ticks === 9) setStreamingStepIndex(2);

      cursor = Math.min(words.length, cursor + 3);
      const partial = words.slice(0, cursor).join(' ');
      const done = cursor >= words.length;

      setConversations((prev) =>
        prev.map((thread) => {
          if (thread.id !== targetThreadId) return thread;
          return {
            ...thread,
            messages: thread.messages.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: partial,
                    codeBlock: done ? simulated.codeBlock : undefined,
                    table: done ? simulated.table : undefined,
                  }
                : m
            ),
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

  const handleClearActiveChat = () => {
    if (!activeThread || activeThread.messages.length === 0) {
      onNotify?.('Mobile conversation is already clean.', 'info');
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
    onNotify?.('Cleared active mobile chat.', 'info');
  };

  const handleDeleteThread = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = conversations.filter((c) => c.id !== id);
    if (remaining.length === 0) {
      const fresh: ConversationThread = {
        id: `mob-conv-${Date.now()}`,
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
    onNotify?.('Conversation removed.', 'info');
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
    onNotify?.('Code snippet copied.', 'success');
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
  };

  const isDark = phoneTheme === 'dark';

  const shellBg = isDark
    ? 'bg-[#0B0C10] text-[#F1F5F9] border-white/[0.12]'
    : 'bg-[#F7F8FA] text-[#0D0E11] border-black/[0.10]';
  const drawerBg = isDark
    ? 'bg-[#0E1015] text-[#F1F5F9] border-white/[0.09]'
    : 'bg-white text-[#0D0E11] border-black/[0.08]';
  const mutedText = isDark ? 'text-[#8B94A7]' : 'text-[#64748B]';
  const kbdStyle = isDark
    ? 'bg-white/[0.05] border-white/[0.10] text-[#94A3B8]'
    : 'bg-[#F8FAFC] border-black/[0.10] text-[#64748B]';
  const subtleHover = isDark ? 'hover:bg-white/[0.06]' : 'hover:bg-black/[0.04]';

  return (
    <div className="w-full max-w-[375px] mx-auto">
      {/* 375px Android Screen Shell */}
      <div
        className={`relative h-[700px] w-full rounded-[32px] border overflow-hidden flex flex-col shadow-[0_28px_80px_-20px_rgba(0,0,0,0.6)] transition-colors duration-300 ${shellBg}`}
      >
        {/* Top Mobile Bar matching Screenshot 1 */}
        <header
          className={`relative z-20 flex items-center justify-between gap-2 px-3.5 py-3 border-b ${
            isDark ? 'border-white/[0.07]' : 'border-black/[0.06]'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open conversations drawer"
              title="Open conversations"
              className={`min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-xl transition-colors active:scale-95 shrink-0 ${mutedText} ${subtleHover}`}
            >
              <PanelLeftOpen className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>

            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border min-w-0 max-w-[205px] ${
                isDark
                  ? 'bg-white/[0.03] border-white/[0.09] text-white/95'
                  : 'bg-white border-black/[0.08] text-[#0D0E11] shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
              <span className="text-[15px] font-bold leading-none shrink-0">FELIX</span>
              <span className={`text-xs ${mutedText}`} aria-hidden="true">
                ·
              </span>
              <span className={`font-mono text-[11px] truncate ${mutedText}`}>
                Gemini 3.5 Flash-Lite
              </span>
            </div>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setPhoneTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={`Switch phone to ${isDark ? 'light' : 'dark'} mode`}
              title={`Switch to ${isDark ? 'Light' : 'Dark'} mode`}
              className={`min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-xl transition-colors active:scale-95 ${mutedText} ${subtleHover}`}
            >
              {isDark ? (
                <Sun className="w-[18px] h-[18px]" strokeWidth={1.75} />
              ) : (
                <Moon className="w-[18px] h-[18px]" strokeWidth={1.75} />
              )}
            </button>

            <button
              type="button"
              onClick={handleClearActiveChat}
              aria-label="Clear active chat"
              title="Clear chat"
              className={`min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-xl transition-colors active:scale-95 ${mutedText} ${subtleHover}`}
            >
              <Trash2 className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>
          </div>
        </header>

        {/* Scrollable Main Content */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 py-5 felix-scroll flex flex-col">
          {!activeThread || activeThread.messages.length === 0 ? (
            <div className="flex flex-col items-center text-center my-auto py-1">
              <FelixHeroEmblem variant={phoneTheme} size={52} />

              <p
                className={`mt-4 text-[13px] tracking-[0.14em] uppercase ${mutedText}`}
              >
                YOUR PERSONAL AI SYSTEM
              </p>

              <h3 className="mt-1.5 font-passero font-normal tracking-normal text-[31px] leading-[1.08]">
                What are we building
                <span className="block bg-gradient-to-r from-[#38BDF8] to-[#2563EB] bg-clip-text text-transparent">
                  today?
                </span>
              </h3>

              <p className={`mt-2.5 text-[16px] leading-snug max-w-[300px] ${mutedText}`}>
                Ask FELIX to think, research, write, explain, or build with you.
              </p>

              {/* Vertical Prompt Launcher Cards matching Screenshot 1 */}
              <div className="mt-5 w-full space-y-2.5">
                {PROMPT_LAUNCHER_CARDS.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleSendPrompt(card.samplePrompt)}
                    className={`group w-full text-left flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl border transition-all active:scale-[0.985] ${
                      isDark
                        ? 'bg-[#14171F] border-white/[0.08] hover:border-[#38BDF8]/40'
                        : 'bg-white border-black/[0.07] hover:border-[#2563EB]/35 shadow-[0_2px_10px_rgba(15,23,42,0.03)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`inline-flex items-center justify-center w-9 h-9 rounded-xl shrink-0 ${
                          isDark
                            ? 'bg-white/[0.05] text-[#38BDF8]'
                            : 'bg-[#EEF4FF] text-[#2563EB]'
                        }`}
                      >
                        {CARD_ICONS[card.id]}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[17px] font-bold leading-tight">
                          {card.title}
                        </div>
                        <div className={`text-[14.5px] leading-snug truncate ${mutedText}`}>
                          {card.subtitle}
                        </div>
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${mutedText}`}
                      strokeWidth={1.75}
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Active Chat Stream Inside Phone Screen */
            <div className="space-y-4 pb-2">
              {activeThread.messages.map((msg, idx) => {
                const isLastAssistant =
                  msg.role === 'assistant' && idx === activeThread.messages.length - 1;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <div
                        className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-br-md text-[16px] leading-snug ${
                          isDark
                            ? 'bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white'
                            : 'bg-[#0D0E11] text-white'
                        }`}
                      >
                        {msg.content}
                      </div>
                    ) : (
                      <div className="w-full flex items-start gap-2.5">
                        <FelixLogo size={24} variant={phoneTheme} className="mt-0.5" />
                        <div className="flex-1 min-w-0 space-y-2">
                          {msg.graphSteps && msg.graphSteps.length > 0 && (
                            <div
                              className={`flex flex-wrap items-center gap-1 text-[10px] font-mono ${mutedText}`}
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

                          <div className="text-[16px] leading-snug whitespace-pre-line">
                            {msg.content}
                            {isLastAssistant && isStreaming && (
                              <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-[#38BDF8] animate-pulse" />
                            )}
                          </div>

                          {msg.codeBlock && (
                            <div className="rounded-xl bg-[#0D1017] text-[#E2E8F0] border border-white/[0.10] overflow-hidden">
                              <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/[0.08] text-[10px] font-mono text-[#94A3B8]">
                                <span className="truncate">{msg.codeBlock.filename}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyCode(msg.codeBlock!.code, msg.id)
                                  }
                                  className="inline-flex items-center gap-1 hover:text-white shrink-0"
                                >
                                  {copiedId === msg.id ? (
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
                              <pre className="p-3 text-[11px] font-mono leading-relaxed overflow-x-auto">
                                <code>{msg.codeBlock.code}</code>
                              </pre>
                            </div>
                          )}

                          {msg.table && (
                            <div
                              className={`rounded-xl border overflow-x-auto ${
                                isDark
                                  ? 'bg-[#14171F] border-white/[0.08]'
                                  : 'bg-white border-black/[0.08]'
                              }`}
                            >
                              <table className="w-full text-left text-[11px] font-mono border-collapse">
                                <thead>
                                  <tr
                                    className={`border-b ${
                                      isDark ? 'border-white/[0.08]' : 'border-black/[0.08]'
                                    }`}
                                  >
                                    {msg.table.headers.map((h) => (
                                      <th key={h} className="px-2.5 py-2 font-semibold">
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
                                          className={`px-2.5 py-2 ${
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

                          {!(isLastAssistant && isStreaming) && (
                            <div
                              className={`flex items-center justify-between pt-0.5 text-[10px] font-mono tabular-nums ${mutedText}`}
                            >
                              <span>
                                Flash-Lite · {msg.latencyMs ?? 118}ms
                              </span>
                              <button
                                type="button"
                                onClick={handleNewChat}
                                className="inline-flex items-center gap-1 hover:text-[#38BDF8]"
                              >
                                <RotateCcw className="w-2.5 h-2.5" />
                                New chat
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

        {/* Bottom Prompt Composer Dock matching Screenshot 1 */}
        <div className="relative z-20 px-3.5 pb-3 pt-1">
          <div
            className={`rounded-2xl border transition-colors ${
              isDark
                ? 'bg-[#14171F] border-white/[0.11] focus-within:border-[#38BDF8]/50'
                : 'bg-white border-black/[0.10] focus-within:border-[#2563EB]/45 shadow-[0_6px_24px_rgba(15,23,42,0.06)]'
            }`}
          >
            <div
              className={`flex items-center gap-1.5 px-3.5 py-2 border-b ${
                isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#10B981]" />
              <span className={`text-[14px] leading-none ${mutedText}`}>
                {isStreaming
                  ? `Streaming · ${activeGraphSteps[Math.min(streamingStepIndex, activeGraphSteps.length - 1)] || 'Reasoning'}`
                  : 'Ready'}
              </span>
            </div>

            <div className="flex items-end gap-2 px-3.5 py-2.5">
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
                className="flex-1 resize-none bg-transparent outline-none text-[17px] leading-snug py-1 max-h-20 placeholder:text-[#7C8598]"
              />
              <button
                type="button"
                onClick={() => handleSendPrompt()}
                disabled={!inputValue.trim() || isStreaming}
                aria-label="Send message"
                className={`inline-flex items-center justify-center w-9 h-9 rounded-xl shrink-0 transition-all active:scale-95 ${
                  inputValue.trim() && !isStreaming
                    ? 'bg-gradient-to-r from-[#38BDF8] to-[#2563EB] text-white shadow-[0_4px_14px_rgba(37,99,235,0.4)]'
                    : isDark
                    ? 'bg-white/[0.07] text-[#64748B] cursor-not-allowed'
                    : 'bg-[#EEF0F4] text-[#94A3B8] cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <p className={`mt-2 text-center text-[13px] ${mutedText}`}>
            FELIX can make mistakes. Verify important information.
          </p>
        </div>

        {/* Slide-Over Conversations Drawer matching Screenshot 2 */}
        <AnimatePresence>
          {drawerOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 z-40 bg-black/35 backdrop-blur-[2px] flex"
            >
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className={`w-[82%] max-w-[295px] h-full border-r flex flex-col shadow-[12px_0_40px_rgba(0,0,0,0.22)] ${drawerBg}`}
              >
                {/* Drawer Brand Header */}
                <div className="flex items-center justify-between px-4 pt-4 pb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FelixLogo size={34} variant={phoneTheme} />
                    <div className="min-w-0">
                      <div className="text-[18px] font-bold leading-none">FELIX</div>
                      <div className={`text-[14px] leading-tight ${mutedText}`}>
                        AI assistant
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close drawer"
                    className={`min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-xl transition-colors ${mutedText} ${subtleHover}`}
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>

                {/* + New Chat Button */}
                <div className="px-3.5 pb-2.5">
                  <button
                    type="button"
                    onClick={handleNewChat}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl border transition-all active:scale-[0.985] ${
                      isDark
                        ? 'bg-white/[0.03] border-white/[0.14] hover:border-[#38BDF8]/50 text-white'
                        : 'bg-white border-black/[0.10] hover:border-[#2563EB]/40 text-[#0D0E11]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-[17px] font-semibold">
                      <Plus className="w-4 h-4 text-[#38BDF8]" strokeWidth={2.25} />
                      New chat
                    </span>
                    <kbd
                      className={`px-2 py-0.5 text-[10.5px] font-mono rounded-md border ${kbdStyle}`}
                    >
                      Ctrl K
                    </kbd>
                  </button>
                </div>

                {/* Search Chats Input */}
                <div className="px-3.5 pb-4">
                  <div
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl border transition-colors ${
                      isDark
                        ? 'bg-white/[0.03] border-white/[0.08] focus-within:border-[#38BDF8]/45'
                        : 'bg-[#F4F5F7] border-black/[0.07] focus-within:border-[#2563EB]/40'
                    }`}
                  >
                    <Search className={`w-4 h-4 shrink-0 ${mutedText}`} strokeWidth={1.75} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search chats"
                      className="w-full bg-transparent outline-none text-[16px] placeholder:text-[#7C8598]"
                    />
                    {searchQuery ? (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className={mutedText}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <kbd
                        className={`px-1.5 py-0.5 text-[10.5px] font-mono rounded-md border shrink-0 ${kbdStyle}`}
                      >
                        /
                      </kbd>
                    )}
                  </div>
                </div>

                {/* CONVERSATIONS Header */}
                <div className="flex items-center justify-between px-4 pb-2">
                  <span
                    className={`text-[13px] tracking-[0.12em] uppercase ${mutedText}`}
                  >
                    CONVERSATIONS
                  </span>
                  <span className={`text-[12px] font-mono tabular-nums ${mutedText}`}>
                    {filteredConversations.length}
                  </span>
                </div>

                {/* Conversation Thread List */}
                <div className="flex-1 overflow-y-auto px-3 space-y-1.5 felix-scroll">
                  {filteredConversations.length === 0 ? (
                    <p className={`px-3 py-6 text-center text-[15px] ${mutedText}`}>
                      No matching conversations
                    </p>
                  ) : (
                    filteredConversations.map((thread) => {
                      const isActive = thread.id === activeThread?.id;
                      const isEditing = editingId === thread.id;
                      return (
                        <div
                          key={thread.id}
                          onClick={() => {
                            if (!isEditing) {
                              setActiveThreadId(thread.id);
                              setDrawerOpen(false);
                            }
                          }}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !isEditing) {
                              setActiveThreadId(thread.id);
                              setDrawerOpen(false);
                            }
                          }}
                          className={`group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl cursor-pointer transition-colors ${
                            isActive
                              ? isDark
                                ? 'bg-white/[0.09] text-white border border-white/[0.10]'
                                : 'bg-[#ECEFF4] text-[#0D0E11] border border-black/[0.06]'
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
                                className="w-full bg-transparent border-b border-[#38BDF8] outline-none text-[16px]"
                              />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCommitRename(thread.id);
                                }}
                                aria-label="Save thread title"
                                className="text-[#10B981] p-0.5"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <span className="truncate text-[16.5px] font-medium">
                                {thread.title}
                              </span>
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
                                  className={`p-1 rounded-lg ${subtleHover}`}
                                >
                                  <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleDeleteThread(thread.id, e)}
                                  aria-label="Delete conversation"
                                  className="p-1 rounded-lg hover:text-rose-500"
                                >
                                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Drawer Footer: Appearance + FELIX AI Engine Status */}
                <div
                  className={`mt-auto border-t px-3.5 py-3 space-y-2.5 ${
                    isDark ? 'border-white/[0.08]' : 'border-black/[0.07]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setPhoneTheme((t) => (t === 'dark' ? 'light' : 'dark'))
                    }
                    className={`w-full flex items-center justify-between px-2 py-2 rounded-xl transition-colors ${subtleHover}`}
                  >
                    <span className="flex items-center gap-2.5 text-[16.5px] font-medium">
                      {isDark ? (
                        <Moon className="w-4 h-4 text-[#38BDF8]" strokeWidth={1.75} />
                      ) : (
                        <Sun className="w-4 h-4 text-[#2563EB]" strokeWidth={1.75} />
                      )}
                      Appearance
                    </span>
                    <span className={`text-[15.5px] ${mutedText}`}>
                      {isDark ? 'Dark' : 'Light'}
                    </span>
                  </button>

                  <div className="flex items-center justify-between gap-2 px-1.5 pt-0.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FelixLogo size={30} variant={phoneTheme} />
                      <div className="min-w-0">
                        <div className="text-[15.5px] font-bold leading-tight truncate">
                          FELIX AI
                        </div>
                        <div className={`text-[10.5px] font-mono truncate ${mutedText}`}>
                          Gemini 3.5 Flash-Lite · LangGraph
                        </div>
                      </div>
                    </div>
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-[#10B981] shrink-0"
                      title="Ready"
                    />
                  </div>
                </div>
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
