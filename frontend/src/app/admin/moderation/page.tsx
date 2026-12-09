"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Eye, EyeOff, MessageSquare, RotateCcw, Search, ShieldAlert, HelpCircle } from "lucide-react";
import AppNav from "@/components/AppNav";
import RequireAuth from "@/components/RequireAuth";
import HeroHeader from "@/components/ui/HeroHeader";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Badge from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { categoryLabel } from "@/lib/labels";
import { timeAgo } from "@/lib/format";
import type { HiddenContent, QuestionSummary } from "@/lib/types";

type Tab = "LIVE" | "HIDDEN";

function Moderation() {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("LIVE");
  const [live, setLive] = useState<QuestionSummary[]>([]);
  const [hidden, setHidden] = useState<HiddenContent>({ questions: [], answers: [] });
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [toHide, setToHide] = useState<QuestionSummary | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    Promise.all([
      api<{ content: QuestionSummary[] }>("/api/questions?page=0&size=50"),
      api<HiddenContent>("/api/staff/moderation/hidden"),
    ])
      .then(([l, h]) => {
        setLive(l.content);
        setHidden(h);
      })
      .catch((e) => toast("error", e.message))
      .finally(() => setLoaded(true));
  }, [toast]);

  useEffect(load, [load]);

  const act = async (key: string, path: string, msg: string) => {
    setBusy(key);
    try {
      await api(path, { method: "PUT" });
      toast("success", msg);
      load();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(null);
    }
  };

  const shown = useMemo(() => {
    const s = search.trim().toLowerCase();
    return live.filter((q) => !s || [q.title, q.excerpt, q.authorName].some((v) => v.toLowerCase().includes(s)));
  }, [live, search]);

  const hiddenCount = hidden.questions.length + hidden.answers.length;

  return (
    <>
      <HeroHeader
        compact
        eyebrow={{ Icon: ShieldAlert, text: "Moderation" }}
        title="Keep Happy Paws safe"
        description="Hide spam, offensive posts or unsafe advice. Hidden content disappears for everyone and can be restored at any time."
        breadcrumbs={[{ href: "/admin", label: "Admin" }]}
        stats={loaded ? [
          { Icon: Eye, value: live.length, label: "live questions" },
          { Icon: EyeOff, value: hidden.questions.length, label: "hidden questions" },
          { Icon: MessageSquare, value: hidden.answers.length, label: "hidden answers" },
        ] : undefined}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">
        <div className="bg-surface border border-border rounded-3xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-border">
            <div className="flex bg-background border border-border rounded-xl p-1">
              {([["LIVE", "Live questions", live.length], ["HIDDEN", "Hidden", hiddenCount]] as const).map(([id, label, n]) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-bold transition-colors ${tab === id ? "bg-surface shadow-sm text-heading" : "text-muted hover:text-heading"}`}
                >
                  {label}
                  <span className={`text-xs px-1.5 rounded-md ${tab === id ? "bg-aqua-light text-primary-dark" : "bg-border/60"}`}>{n}</span>
                </button>
              ))}
            </div>
            {tab === "LIVE" && (
              <div className="relative w-full sm:w-72">
                <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search questions…"
                  aria-label="Search questions"
                  className="w-full h-10 rounded-xl border border-border bg-surface pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-aqua-light"
                />
              </div>
            )}
          </div>

          {!loaded ? (
            <div className="p-6 flex flex-col gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : tab === "LIVE" ? (
            shown.length === 0 ? (
              <p className="px-6 py-14 text-center text-muted">No questions to show.</p>
            ) : (
              <ul className="divide-y divide-border">
                {shown.map((q, i) => (
                  <motion.li
                    key={q.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i, 10) * 0.03 }}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-4 px-6 py-4"
                  >
                    <span className="w-10 h-10 shrink-0 rounded-xl bg-aqua-light flex items-center justify-center"><HelpCircle size={19} className="text-primary-dark" /></span>
                    <div className="min-w-0 flex-1">
                      <Link href={`/questions/${q.id}`} className="font-bold hover:text-primary-dark line-clamp-1">{q.title}</Link>
                      <p className="text-sm text-muted line-clamp-1">{q.excerpt}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-muted">
                        <Badge tone="teal">{categoryLabel[q.category]}</Badge>
                        <span>{q.authorName}</span>·<span>{timeAgo(q.createdAt)}</span>·<span>{q.answerCount} answer{q.answerCount === 1 ? "" : "s"}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Link href={`/questions/${q.id}`} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border text-sm font-bold hover:border-primary">
                        Review answers
                      </Link>
                      <button onClick={() => setToHide(q)} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-bold text-danger hover:bg-[#FEF2F2]">
                        <EyeOff size={15} /> Hide
                      </button>
                    </div>
                  </motion.li>
                ))}
              </ul>
            )
          ) : hiddenCount === 0 ? (
            <div className="px-6 py-14 flex flex-col items-center text-center gap-3">
              <span className="w-16 h-16 rounded-2xl bg-aqua-light flex items-center justify-center"><ShieldAlert size={28} className="text-primary-dark" /></span>
              <p className="font-bold">Nothing hidden</p>
              <p className="text-sm text-muted">Questions and answers you hide will appear here.</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {hidden.questions.length > 0 && (
                <section>
                  <h3 className="px-6 py-3 bg-background border-b border-border text-xs font-bold uppercase tracking-wider text-muted">Hidden questions</h3>
                  <ul className="divide-y divide-border">
                    {hidden.questions.map((q) => (
                      <li key={q.id} className="flex flex-wrap sm:flex-nowrap items-center gap-4 px-6 py-4 bg-[#FAFAFA]">
                        <span className="w-10 h-10 shrink-0 rounded-xl bg-[#FEF2F2] flex items-center justify-center"><EyeOff size={18} className="text-danger" /></span>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-muted line-clamp-1">{q.title}</div>
                          <p className="text-sm text-muted line-clamp-1">{q.excerpt}</p>
                          <div className="text-xs text-muted mt-1">by {q.authorName} · asked {timeAgo(q.createdAt)}</div>
                        </div>
                        <button
                          disabled={busy === `q${q.id}`}
                          onClick={() => act(`q${q.id}`, `/api/staff/questions/${q.id}/restore`, "Question restored")}
                          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border text-sm font-bold hover:border-primary hover:text-primary-dark disabled:opacity-50"
                        >
                          <RotateCcw size={15} /> Restore
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {hidden.answers.length > 0 && (
                <section>
                  <h3 className="px-6 py-3 bg-background border-y border-border text-xs font-bold uppercase tracking-wider text-muted">Hidden answers</h3>
                  <ul className="divide-y divide-border">
                    {hidden.answers.map((a) => (
                      <li key={a.id} className="flex flex-wrap sm:flex-nowrap items-center gap-4 px-6 py-4 bg-[#FAFAFA]">
                        <span className="w-10 h-10 shrink-0 rounded-xl bg-[#FEF2F2] flex items-center justify-center"><MessageSquare size={18} className="text-danger" /></span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-muted line-clamp-2">&ldquo;{a.content}&rdquo;</p>
                          <div className="text-xs text-muted mt-1">
                            {a.authorName} · {a.clinicName} · on{" "}
                            <Link href={`/questions/${a.questionId}`} className="font-semibold text-primary-dark hover:underline">{a.questionTitle}</Link>
                          </div>
                        </div>
                        <button
                          disabled={busy === `a${a.id}`}
                          onClick={() => act(`a${a.id}`, `/api/staff/answers/${a.id}/restore`, "Answer restored")}
                          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border text-sm font-bold hover:border-primary hover:text-primary-dark disabled:opacity-50"
                        >
                          <RotateCcw size={15} /> Restore
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </div>
      </main>

      <ConfirmDialog
        open={!!toHide}
        onClose={() => setToHide(null)}
        onConfirm={() => {
          if (!toHide) return;
          act(`h${toHide.id}`, `/api/staff/questions/${toHide.id}/hide`, "Question hidden").then(() => setToHide(null));
        }}
        loading={busy === `h${toHide?.id}`}
        title="Hide this question?"
        message={`"${toHide?.title ?? ""}" will disappear from the public list. You can restore it from the Hidden tab.`}
        confirmText="Hide question"
      />
    </>
  );
}

export default function ModerationPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppNav />
      <RequireAuth roles={["ADMIN", "SYSTEM_STAFF"]}>
        <Moderation />
      </RequireAuth>
      <footer className="border-t border-border bg-surface mt-auto">
        <div className="max-w-6xl mx-auto px-6 py-5 text-sm text-muted">© 2026 Happy Paws · Admin console</div>
      </footer>
    </div>
  );
}
