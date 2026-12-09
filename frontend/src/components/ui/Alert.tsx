import { CheckCircle2, CircleAlert } from "lucide-react";

export default function Alert({ type = "error", children }: { type?: "error" | "success"; children: React.ReactNode }) {
  const ok = type === "success";
  return (
    <div
      role={ok ? "status" : "alert"}
      className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-medium ${
        ok ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#FEE2E2] text-[#991B1B]"
      }`}
    >
      {ok ? <CheckCircle2 size={18} className="shrink-0 mt-px" /> : <CircleAlert size={18} className="shrink-0 mt-px" />}
      <span>{children}</span>
    </div>
  );
}
