"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Building2, CheckCircle2, MessageCircle, PawPrint } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { categoryLabel } from "@/lib/labels";
import { topicStyle } from "@/lib/topicStyle";
import { timeAgo } from "@/lib/format";
import type { QuestionSummary } from "@/lib/types";

const edge: Record<string, string> = {
  OPEN: "before:bg-[#38BDF8]",
  ANSWERED: "before:bg-secondary",
  RESOLVED: "before:bg-[#CBD5E1]",
  HIDDEN: "before:bg-danger",
};

export default function QuestionCard({ q, index = 0 }: { q: QuestionSummary; index?: number }) {
  const t = topicStyle[q.category];
  const answered = q.answerCount > 0;

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.05 }}>
      <Link
        href={`/questions/${q.id}`}
        className={`group relative flex gap-5 overflow-hidden bg-surface border border-border rounded-2xl p-5 md:p-6 transition-all hover:border-[#B9D9D6] hover:shadow-[0_18px_40px_-12px_rgba(0,109,104,0.22)] hover:-translate-y-0.5 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 ${edge[q.status]}`}
      >
        <span className={`hidden sm:flex w-12 h-12 shrink-0 rounded-2xl items-center justify-center ${t.bg}`}>
          <t.Icon size={22} className={t.fg} />
        </span>

        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className={`font-bold ${t.fg}`}>{categoryLabel[q.category]}</span>
            <span className="text-[#B6C2CC]">•</span>
            <span className="text-muted">{timeAgo(q.createdAt)}</span>
            {q.status === "RESOLVED" && (
              <span className="ml-auto inline-flex items-center gap-1 font-bold text-muted">
                <CheckCircle2 size={14} /> Resolved
              </span>
            )}
          </div>

          <h3 className="text-[17px] md:text-lg font-bold leading-snug text-heading group-hover:text-primary-dark transition-colors line-clamp-2">
            {q.title}
          </h3>
          <p className="text-sm text-muted leading-relaxed line-clamp-2">{q.excerpt}</p>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="flex items-center gap-2 mr-2">
              <Avatar name={q.authorName} size={26} />
              <span className="text-sm font-semibold">{q.authorName}</span>
            </span>
            <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${answered ? "bg-aqua-light text-primary-dark" : "bg-[#F1F5F9] text-muted"}`}>
              <MessageCircle size={13} />
              {answered ? `${q.answerCount} ${q.answerCount > 1 ? "answers" : "answer"}` : "Awaiting answer"}
            </span>
            {q.petName && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F8FAFC] border border-border text-muted">
                <PawPrint size={13} /> {q.petName}{q.petBreed ? ` · ${q.petBreed}` : ""}
              </span>
            )}
            {q.targetClinicName && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F8FAFC] border border-border text-muted">
                <Building2 size={13} /> {q.targetClinicName}
              </span>
            )}
          </div>
        </div>

        <ArrowUpRight size={20} className="hidden md:block shrink-0 text-[#B6C2CC] group-hover:text-primary transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </motion.div>
  );
}
