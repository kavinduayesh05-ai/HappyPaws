"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, CircleAlert, X } from "lucide-react";

type ToastType = "success" | "error";
interface Toast { id: number; type: ToastType; message: string }

const ToastCtx = createContext<(type: ToastType, message: string) => void>(() => {});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);

  const push = useCallback(
    (type: ToastType, message: string) => {
      const id = Date.now() + Math.random();
      setToasts((ts) => [...ts.slice(-2), { id, type, message }]);
      setTimeout(() => dismiss(id), 3800);
    },
    [dismiss]
  );

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="fixed z-[60] top-5 right-5 flex flex-col gap-2.5 w-[min(380px,calc(100vw-40px))]">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 60, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className="flex items-start gap-3 bg-surface border border-border rounded-2xl pl-4 pr-2 py-3 shadow-[0_16px_40px_rgba(20,37,54,0.16)]"
            >
              {t.type === "success" ? (
                <CheckCircle2 size={20} className="text-success shrink-0 mt-0.5" />
              ) : (
                <CircleAlert size={20} className="text-danger shrink-0 mt-0.5" />
              )}
              <p className="flex-1 text-sm font-semibold leading-relaxed">{t.message}</p>
              <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="w-7 h-7 rounded-md flex items-center justify-center text-muted hover:bg-blue-light">
                <X size={15} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
