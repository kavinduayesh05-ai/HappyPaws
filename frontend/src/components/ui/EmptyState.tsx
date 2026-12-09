import type { LucideIcon } from "lucide-react";

export default function EmptyState({ icon: Icon, title, text, action }: {
  icon: LucideIcon; title: string; text: string; action?: React.ReactNode;
}) {
  return (
    <div className="bg-surface border border-border rounded-3xl px-8 py-14 flex flex-col items-center text-center gap-3">
      <span className="relative w-20 h-20 rounded-full bg-aqua-light flex items-center justify-center mb-1">
        <span className="absolute inset-0 rounded-full bg-aqua-light animate-ping opacity-40" />
        <Icon size={34} className="relative text-primary-dark" />
      </span>
      <p className="text-lg font-bold">{title}</p>
      <p className="text-muted text-[15px] max-w-sm">{text}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
