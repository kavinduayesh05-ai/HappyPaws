"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";

type ToastType = "success" | "error" | "info" | "warning";
type ToastFn = (type: ToastType | string, message?: string) => void;

interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
}

const TYPES: ToastType[] = ["success", "error", "info", "warning"];
const DURATION = 4500;

const styles: Record<ToastType, { Icon: typeof Info; title: string; icon: string; bar: string; edge: string }> = {
  success: { Icon: CheckCircle2, title: "Done", icon: "text-[#059669] bg-[#ECFDF5]", bar: "bg-[#059669]", edge: "border-l-[#059669]" },
  error: { Icon: XCircle, title: "Something went wrong", icon: "text-[#DC2626] bg-[#FEF2F2]", bar: "bg-[#DC2626]", edge: "border-l-[#DC2626]" },
  warning: { Icon: AlertTriangle, title: "Heads up", icon: "text-[#D97706] bg-[#FFFBEB]", bar: "bg-[#D97706]", edge: "border-l-[#D97706]" },
  info: { Icon: Info, title: "Note", icon: "text-[#006D68] bg-[#D8F2F0]", bar: "bg-[#006D68]", edge: "border-l-[#006D68]" },
};

const ToastContext = createContext<ToastFn>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback<ToastFn>((a, b) => {
    let type: ToastType = "info";
    let message = "";
    if (TYPES.includes(a as ToastType)) {
      type = a as ToastType;
      message = b ?? "";
    } else if (b && TYPES.includes(b as ToastType)) {
      type = b as ToastType;
      message = a;
    } else {
      message = [a, b].filter(Boolean).join(" ");
    }
    if (!message.trim()) message = type === "error" ? "Please try again." : "Saved successfully.";

    const id = nextId.current++;
    setToasts((list) => [...list.slice(-3), { id, type, message }]);
    setTimeout(() => dismiss(id), DURATION);
  }, [dismiss]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div aria-live="polite" className="fixed bottom-6 right-4 sm:right-6 z-[100] flex flex-col gap-3 w-[calc(100%-2rem)] sm:w-96 pointer-events-none">
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const s = styles[t.type];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 60, transition: { duration: 0.2 } }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                role={t.type === "error" ? "alert" : "status"}
                className={`pointer-events-auto relative overflow-hidden rounded-2xl bg-white border border-[#DCE7E9] border-l-4 ${s.edge} shadow-[0_18px_50px_rgba(20,37,54,0.18)]`}
              >
                <div className="flex items-start gap-3 p-4 pr-11">
                  <span className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center ${s.icon}`}>
                    <s.Icon size={19} />
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-sm font-bold text-[#142536]">{s.title}</p>
                    <p className="text-sm text-[#5B6B7A] leading-snug mt-0.5 break-words">{t.message}</p>
                  </div>
                </div>
                <button
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  className="absolute top-3 right-3 w-7 h-7 rounded-lg flex items-center justify-center text-[#5B6B7A] hover:bg-[#F7FCFC] hover:text-[#142536]"
                >
                  <X size={16} />
                </button>
                <motion.span
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: DURATION / 1000, ease: "linear" }}
                  className={`absolute bottom-0 left-0 h-[3px] w-full origin-left ${s.bar} opacity-60`}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
