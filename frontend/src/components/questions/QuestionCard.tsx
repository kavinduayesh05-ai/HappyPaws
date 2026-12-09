"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Building2, MessageCircle, PawPrint } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Avatar from "@/components/ui/Avatar";
import { categoryLabel, statusInfo } from "@/lib/labels";
import { timeAgo } from "@/lib/format";
import type { QuestionSummary } from "@/lib/types";

export default function QuestionCard({ q, index = 0 }: { q: QuestionSummary; index?: number }) {
  const st = statusInfo[q.status];
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index, 8) * 0.05 }}
      whileHover={{ y: -3 }}
    >
      <Link
        href={`/questions/${q.id}`}
        className="block bg-surface border border-border rounded-2xl p-6 hover:border-secondary hover:shadow-[0_14px_34px_rgba(0,109,104,0.1)] transition-[border,box-shadow]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <Avatar name={q.authorName} size={36} />
            <div className="leading-tight">
              <div className="text-sm font-bold">{q.authorName}</div>
              <div className="text-xs text-muted">Asked {timeAgo(q.createdAt)}</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Badge tone="teal">{categoryLabel[q.category]}</Badge>
            <Badge tone={st.tone}>{st.label}</Badge>
          </div>
        </div>
        <h3 className="text-lg font-bold leading-snug mb-1.5">{q.title}</h3>
        <p className="text-sm text-muted leading-relaxed mb-4">{q.excerpt}</p>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-muted">
          <span className="flex items-center gap-1.5">
            <MessageCircle size={15} />
            {q.answerCount === 0 ? "No answers yet" : `${q.answerCount} clinic answer${q.answerCount > 1 ? "s" : ""}`}
          </span>
          {q.petName && (
            <span className="flex items-center gap-1.5">
              <PawPrint size={15} />
              {q.petName}
              {q.petBreed ? ` · ${q.petBreed}` : ""}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Building2 size={15} />
            {q.targetClinicName ? `Asked to ${q.targetClinicName}` : "Asked to all clinics"}
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
