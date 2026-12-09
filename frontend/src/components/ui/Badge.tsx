type Tone = "teal" | "success" | "info" | "neutral" | "pending" | "danger";

const tones: Record<Tone, string> = {
  teal: "bg-aqua-light text-primary-dark",
  success: "bg-[#DCFCE7] text-[#166534]",
  info: "bg-[#E0F2FE] text-[#075985]",
  neutral: "bg-blue-light text-muted",
  pending: "bg-[#FEF3C7] text-[#92400E]",
  danger: "bg-[#FEE2E2] text-[#991B1B]",
};

export default function Badge({ tone = "teal", children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${tones[tone]}`}>{children}</span>;
}
