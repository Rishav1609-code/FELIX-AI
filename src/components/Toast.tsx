import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Info, Sparkles } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'info' | 'success' | 'action';
}

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastStack: React.FC<ToastStackProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 pointer-events-none max-w-sm w-[calc(100vw-2.5rem)]"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.button
            key={toast.id}
            type="button"
            onClick={() => onDismiss(toast.id)}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl bg-white/95 dark:bg-[#14161B]/95 backdrop-blur-xl border border-black/10 dark:border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.28)] text-sm text-[#0D0E11] dark:text-[#F4F6FA]"
          >
            <span
              className={`inline-flex items-center justify-center w-6 h-6 rounded-lg shrink-0 ${
                toast.tone === 'success'
                  ? 'bg-[#10B981]/15 text-[#10B981]'
                  : toast.tone === 'action'
                  ? 'bg-[#38BDF8]/15 text-[#38BDF8]'
                  : 'bg-black/[0.06] dark:bg-white/[0.08] text-slate-600 dark:text-slate-300'
              }`}
            >
              {toast.tone === 'success' ? (
                <Check className="w-3.5 h-3.5" strokeWidth={2} />
              ) : toast.tone === 'action' ? (
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
              ) : (
                <Info className="w-3.5 h-3.5" strokeWidth={1.75} />
              )}
            </span>
            <span className="leading-snug flex-1">{toast.message}</span>
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
};
