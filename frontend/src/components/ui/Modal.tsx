"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X, type LucideIcon } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  icon?: LucideIcon;
  tone?: "teal" | "danger";
  size?: "sm" | "md" | "lg";
  onSubmit?: (e: React.FormEvent) => void;
  footer?: React.ReactNode;
  children?: React.ReactNode;
}

const widths = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-2xl" };

export default function Modal({ open, onClose, title, description, icon: Icon, tone = "teal", size = "md", onSubmit, footer, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const Panel = onSubmit ? motion.form : motion.div;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#142536]/45 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <Panel
            onSubmit={onSubmit}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className={`w-full ${widths[size]} max-h-[90vh] flex flex-col bg-surface rounded-3xl shadow-2xl overflow-hidden`}
          >
            <div className="flex items-start justify-between gap-4 px-7 py-5 border-b border-border">
              <div className="flex items-center gap-3">
                {Icon && (
                  <span className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${tone === "danger" ? "bg-[#FEE2E2]" : "bg-aqua-light"}`}>
                    <Icon size={22} className={tone === "danger" ? "text-danger" : "text-primary-dark"} />
                  </span>
                )}
                <div>
                  <h2 id="modal-title" className="text-xl font-bold">{title}</h2>
                  {description && <p className="text-sm text-muted mt-0.5">{description}</p>}
                </div>
              </div>
              <button type="button" onClick={onClose} aria-label="Close" className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center text-muted hover:bg-blue-light">
                <X size={20} />
              </button>
            </div>
            {children && <div className="px-7 py-6 overflow-y-auto">{children}</div>}
            {footer && <div className="flex justify-end gap-3 px-7 py-4 border-t border-border bg-background">{footer}</div>}
          </Panel>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
