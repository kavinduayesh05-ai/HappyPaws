"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Building2, Inbox, MessageCircle, PawPrint, Stethoscope, Target, UserPlus, Users } from "lucide-react";
import AppNav from "@/components/AppNav";
import RequireAuth from "@/components/RequireAuth";
import HeroHeader from "@/components/ui/HeroHeader";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { categoryLabel } from "@/lib/labels";
import { topicStyle } from "@/lib/topicStyle";
import { timeAgo } from "@/lib/format";
import { roleLabel } from "@/lib/roles";
import type { Account, ConversationSummary, QuestionSummary } from "@/lib/types";

type Filter = "all" | "direct" | "unanswered";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [inbox, setInbox] = useState<QuestionSummary[]>([]);
  const [chats, setChats] = useState<ConversationSummary[]>([]);
  const [team, setTeam] = useState<Account[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    Promise.all([
      api<QuestionSummary[]>("/api/clinic/questions/inbox").then(setInbox),
      api<ConversationSummary[]>("/api/conversations").then(setChats),
      api<Account[]>("/api/clinic/staff").then(setTeam),
    ])
      .catch((e) => toast("error", e.message))
      .finally(() => setLoaded(true));
  }, [toast]);

  const direct = inbox.filter((q) => q.targetClinicId === user?.clinicId);
  const unanswered = inbox.filter((q) => q.answerCount === 0);
  const unread = chats.reduce((n, c) => n + c.unreadCount, 0);
  const firstName = (user?.fullName ?? "").replace(/^Dr\.?\s+/i, "Dr. ").split(" ").slice(0, 2).join(" ");

  const list = useMemo(
    () => (filter === "direct" ? direct : filter === "unanswered" ? unanswered : inbox),
    [filter, inbox, direct, unanswered]
  );

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All", count: inbox.length },
    { id: "direct", label: "Asked to us", count: direct.length },
    { id: "unanswered", label: "Unanswered", count: unanswered.length },
  ];

  return (
    <>
      <HeroHeader
        eyebrow={{ Icon: Building2, text: user?.clinicName ?? "Your clinic" }}
        title={`${greeting()}, ${firstName}`}
        description="Here's what pet owners are waiting on today."
        actions={
          user?.role === "CLINIC_ADMIN" ? (
            <Link href="/clinic/staff" className="h-12 inline-flex items-center gap-2 px-6 rounded-2xl bg-secondary hover:bg-[#1A9C94] text-white font-bold shadow-[0_10px_30px_rgba(0,0,0,0.18)] transition-colors">
              <UserPlus size={19} /> Invite a vet
            </Link>
          ) : undefined
        }
        stats={loaded ? [
          { Icon: Inbox, value: inbox.length, label: "open questions" },
          { Icon: Target, value: direct.length, label: "asked to you" },
          { Icon: Stethoscope, value: unanswered.length, label: "still unanswered" },
          { Icon: MessageCircle, value: unread, label: unread === 1 ? "unread message" : "unread messages" },
        ] : undefined}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 grid lg:grid-cols-[1fr_340px] gap-8 items-start">
        <section className="bg-surface border border-border rounded-3xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5 border-b border-border">
            <div>
              <h2 className="text-lg font-extrabold">Question inbox</h2>
              <p className="text-sm text-muted">Questions your clinic can answer, newest first.</p>
            </div>
            <div className="flex bg-background border border-border rounded-xl p-1">
              {filters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-bold transition-colors ${filter === f.id ? "bg-surface shadow-sm text-heading" : "text-muted hover:text-heading"}`}
                >
                  {f.label}
                  <span className={`text-xs px-1.5 rounded-md ${filter === f.id ? "bg-aqua-light text-primary-dark" : "bg-border/60"}`}>{f.count}</span>
                </button>
              ))}
            </div>
          </div>

          {!loaded ? (
            <div className="p-6 flex flex-col gap-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)}</div>
          ) : list.length === 0 ? (
            <div className="px-6 py-14 flex flex-col items-center text-center gap-3">
              <span className="w-16 h-16 rounded-2xl bg-aqua-light flex items-center justify-center"><Inbox size={28} className="text-primary-dark" /></span>
              <p className="font-bold">You&apos;re all caught up</p>
              <p className="text-sm text-muted">New questions from pet owners will appear here.</p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {list.map((q, i) => {
                const t = topicStyle[q.category];
                const isDirect = q.targetClinicId === user?.clinicId;
                return (
                  <motion.li key={q.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.04 }}>
                    <Link href={`/questions/${q.id}`} className="group flex items-center gap-4 px-6 py-4 hover:bg-blue-light/60 transition-colors">
                      <span className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${t.bg}`}><t.Icon size={20} className={t.fg} /></span>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <span className={`text-xs font-bold ${t.fg}`}>{categoryLabel[q.category]}</span>
                          {isDirect && <Badge tone="pending">Asked to you</Badge>}
                          {q.answerCount === 0 && <Badge tone="info">Unanswered</Badge>}
                        </div>
                        <p className="font-bold truncate group-hover:text-primary-dark">{q.title}</p>
                        <p className="text-xs text-muted mt-0.5 flex flex-wrap gap-x-2">
                          <span>{q.authorName}</span>
                          {q.petName && <span className="flex items-center gap-1"><PawPrint size={12} /> {q.petName}</span>}
                          <span>· {timeAgo(q.createdAt)}</span>
                          {q.answerCount > 0 && <span>· {q.answerCount} answer{q.answerCount > 1 ? "s" : ""}</span>}
                        </p>
                      </div>
                      <span className={`hidden sm:inline-flex h-9 items-center gap-1.5 px-4 rounded-lg text-sm font-bold transition-colors ${q.answerCount === 0 ? "bg-primary-dark text-white group-hover:bg-primary" : "border border-border text-heading group-hover:border-primary"}`}>
                        {q.answerCount === 0 ? "Answer" : "View"} <ArrowRight size={15} />
                      </span>
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </section>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-24">
          <div className="bg-surface border border-border rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold">Messages</h3>
              <Link href="/messages" className="text-sm font-bold text-primary-dark hover:underline">Open inbox</Link>
            </div>
            {!loaded ? (
              <Skeleton className="h-24" />
            ) : chats.length === 0 ? (
              <p className="text-sm text-muted">No private chats yet. Owners can message your clinic from their questions.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {chats.slice(0, 4).map((c) => (
                  <li key={c.id}>
                    <Link href={`/messages?c=${c.id}`} className="flex items-center gap-3 rounded-xl p-2 -mx-2 hover:bg-blue-light transition-colors">
                      <Avatar name={c.ownerName} size={38} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold truncate">{c.ownerName}</span>
                          {c.lastMessageAt && <span className="text-[11px] text-muted shrink-0">{timeAgo(c.lastMessageAt)}</span>}
                        </div>
                        <p className={`text-xs truncate ${c.unreadCount ? "text-heading font-semibold" : "text-muted"}`}>{c.lastMessage ?? c.subject}</p>
                      </div>
                      {c.unreadCount > 0 && <span className="w-5 h-5 shrink-0 rounded-full bg-primary-dark text-white text-[11px] font-bold flex items-center justify-center">{c.unreadCount}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-surface border border-border rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold flex items-center gap-2"><Users size={18} className="text-primary" /> Your team</h3>
              {user?.role === "CLINIC_ADMIN" && <Link href="/clinic/staff" className="text-sm font-bold text-primary-dark hover:underline">Manage</Link>}
            </div>
            {!loaded ? (
              <Skeleton className="h-24" />
            ) : (
              <ul className="flex flex-col gap-3">
                {team.filter((m) => m.enabled).map((m) => (
                  <li key={m.id} className="flex items-center gap-3">
                    <Avatar name={m.fullName} size={36} dark={m.role === "CLINIC_ADMIN"} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold truncate">{m.fullName}{m.id === user?.id && <span className="text-muted font-medium"> (you)</span>}</div>
                      <div className="text-xs text-muted">{roleLabel[m.role]}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </main>
    </>
  );
}

export default function ClinicPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppNav />
      <RequireAuth roles={["CLINIC_ADMIN", "CLINIC_STAFF"]}>
        <Dashboard />
      </RequireAuth>
      <footer className="border-t border-border bg-surface mt-auto">
        <div className="max-w-6xl mx-auto px-6 py-5 text-sm text-muted">© 2026 Happy Paws · Clinic portal</div>
      </footer>
    </div>
  );
}
