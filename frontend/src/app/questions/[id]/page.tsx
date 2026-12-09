"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { CheckCircle2, EyeOff, MessageCircle, ShieldAlert, ShieldCheck, ThumbsUp } from "lucide-react";
import AppShell from "@/components/AppShell";
import PageHeader from "@/components/ui/PageHeader";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button, { LinkButton } from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { CardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { categoryLabel, statusInfo } from "@/lib/labels";
import { timeAgo } from "@/lib/format";
import TitleTag, { staffTitleLabel } from "@/components/ui/TitleTag";
import type { QuestionDetail } from "@/lib/types";

type HideTarget = { kind: "question" } | { kind: "answer"; id: number; name: string } | null;

function ReplyBox({ onSend }: { onSend: (text: string) => Promise<boolean> }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!text.trim()) return;
        setBusy(true);
        const ok = await onSend(text);
        setBusy(false);
        if (ok) setText("");
      }}
      className="flex gap-2"
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a follow-up…"
        aria-label="Write a follow-up"
        className="flex-1 min-h-10 rounded-xl border border-border bg-surface px-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-aqua-light"
      />
      <Button type="submit" variant="secondary" size="sm" loading={busy} className="min-h-10">Reply</Button>
    </form>
  );
}

function QuestionPageContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const toast = useToast();
  const [q, setQ] = useState<QuestionDetail | null>(null);
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState("");
  const [posting, setPosting] = useState(false);
  const [confirmResolve, setConfirmResolve] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [hideTarget, setHideTarget] = useState<HideTarget>(null);
  const [hiding, setHiding] = useState(false);

  const load = useCallback(() => {
    api<QuestionDetail>(`/api/questions/${id}`).then(setQ).catch((e) => setError(e.message));
  }, [id]);

  useEffect(load, [load]);

  const run = async (fn: () => Promise<unknown>, success: string) => {
    try {
      await fn();
      toast("success", success);
      load();
      return true;
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Something went wrong");
      return false;
    }
  };

  if (error) return <AppShell><Alert>{error}</Alert></AppShell>;

  if (!q) {
    return (
      <AppShell header={<div className="bg-surface border-b border-border"><div className="max-w-6xl mx-auto px-6 py-10 flex flex-col gap-3"><Skeleton className="h-4 w-40" /><Skeleton className="h-9 w-2/3" /></div></div>}>
        <div className="flex flex-col gap-4 max-w-3xl"><CardSkeleton /><CardSkeleton /></div>
      </AppShell>
    );
  }

  const isAuthor = user?.id === q.authorId;
  const isClinic = user?.role === "CLINIC_ADMIN" || user?.role === "CLINIC_STAFF";
  const isMod = user?.role === "ADMIN" || user?.role === "SYSTEM_STAFF";
  const canAnswer = isClinic && (!q.targetClinicId || q.targetClinicId === user?.clinicId) && q.status !== "RESOLVED";
  const st = statusInfo[q.status];

  const postAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;
    setPosting(true);
    const ok = await run(() => api(`/api/clinic/questions/${q.id}/answers`, { method: "POST", json: { content: answer } }), "Answer posted. The owner has been emailed.");
    if (ok) setAnswer("");
    setPosting(false);
  };

  const resolve = async () => {
    setResolving(true);
    await run(() => api(`/api/owner/questions/${q.id}/resolve`, { method: "PUT" }), "Marked as resolved");
    setResolving(false);
    setConfirmResolve(false);
  };

  const hide = async () => {
    if (!hideTarget) return;
    setHiding(true);
    try {
      if (hideTarget.kind === "question") {
        await api(`/api/staff/questions/${q.id}/hide`, { method: "PUT" });
        toast("success", "Question hidden. You can restore it from Moderation.");
        router.push("/admin/moderation");
        return;
      }
      await api(`/api/staff/answers/${hideTarget.id}/hide`, { method: "PUT" });
      toast("success", "Answer hidden. You can restore it from Moderation.");
      load();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Couldn't hide this");
    } finally {
      setHiding(false);
      setHideTarget(null);
    }
  };

  return (
    <AppShell
      header={
        <PageHeader
          title={q.title}
          breadcrumbs={[{ href: "/questions", label: "Questions" }, { href: `/questions?category=${q.category}`, label: categoryLabel[q.category] }]}
          actions={<><Badge tone="teal">{categoryLabel[q.category]}</Badge><Badge tone={st.tone}>{st.label}</Badge></>}
        />
      }
    >
      <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
        <div className="flex flex-col gap-5 min-w-0">
          <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="bg-surface border border-border rounded-3xl p-7 md:p-8 flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <Avatar name={q.authorName} />
              <div className="leading-tight">
                <div className="font-bold">{q.authorName}</div>
                <div className="text-xs text-muted">Asked {timeAgo(q.createdAt)} · {q.targetClinicName ? `to ${q.targetClinicName}` : "to all clinics"}</div>
              </div>
            </div>
            <p className="leading-relaxed whitespace-pre-line text-[16px]">{q.description}</p>
            {q.pet && (
              <div className="flex flex-wrap gap-x-8 gap-y-3 bg-blue-light rounded-2xl px-5 py-4">
                {[
                  ["Pet", q.pet.name], ["Species", q.pet.species], ["Breed", q.pet.breed], ["Age", q.pet.age],
                  ["Weight", q.pet.weightKg ? `${q.pet.weightKg} kg` : null], ["Vaccinated", q.pet.vaccinated ? "Yes" : "No"],
                ].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="flex flex-col">
                    <span className="text-xs text-muted">{k}</span>
                    <span className="text-sm font-bold">{v}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.article>

          <div className="flex items-center justify-between mt-2">
            <h2 className="text-xl font-bold">
              {q.answers.length === 0 ? "No answers yet" : `${q.answers.length} answer${q.answers.length > 1 ? "s" : ""} from clinics`}
            </h2>
            {q.answers.length > 1 && <span className="text-sm text-muted">Most helpful first</span>}
          </div>

          {q.answers.length === 0 && !canAnswer && (
            <div className="bg-surface border border-dashed border-[#B9D9D6] rounded-2xl p-6 text-sm text-muted text-center">
              Verified clinics have been notified. You&apos;ll get an email as soon as one answers.
            </div>
          )}

          {q.answers.map((a, i) => (
            <motion.div key={a.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="flex flex-col gap-3">
              <div className="bg-surface border border-border rounded-2xl p-5 md:p-6 flex gap-4">
                <Avatar name={a.authorName} />
                <div className="flex-1 min-w-0 flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{a.authorName}</span>
                    <TitleTag title={a.authorTitle} />
                    <Badge tone="teal">{a.clinicName}</Badge>
                    <span className="text-xs text-muted">· {timeAgo(a.createdAt)}</span>
                    {isMod && (
                      <button
                        onClick={() => setHideTarget({ kind: "answer", id: a.id, name: a.authorName })}
                        className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-danger hover:bg-[#FEF2F2] rounded-lg px-2.5 py-1.5 transition-colors"
                      >
                        <EyeOff size={14} /> Hide
                      </button>
                    )}
                  </div>
                  <p className="leading-relaxed whitespace-pre-line">{a.content}</p>
                  {isAuthor ? (
                    <button
                      onClick={() => run(() => api(`/api/owner/answers/${a.id}/helpful`, { method: "POST" }), "Thanks for your feedback")}
                      className="self-start flex items-center gap-1.5 text-sm font-bold text-primary hover:text-primary-dark rounded-lg px-2 py-1 -mx-2 hover:bg-aqua-light/60"
                    >
                      <ThumbsUp size={16} /> Helpful ({a.helpfulCount})
                    </button>
                  ) : a.helpfulCount > 0 ? (
                    <span className="flex items-center gap-1.5 text-sm font-bold text-primary"><ThumbsUp size={16} /> {a.helpfulCount} found this helpful</span>
                  ) : null}
                </div>
              </div>

              {(a.replies.length > 0 || isAuthor || user?.clinicId === a.clinicId) && (
                <div className="ml-8 md:ml-14 pl-4 border-l-2 border-aqua-light flex flex-col gap-2.5">
                  {a.replies.map((r) => (
                    <div key={r.id} className="bg-surface border border-border rounded-2xl px-4 py-3 flex gap-3">
                      <Avatar name={r.authorName} size={32} />
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-bold">{r.authorName}</span>
                          <Badge tone={r.authorRole === "OWNER" ? "neutral" : "teal"}>{r.authorRole === "OWNER" ? "Owner" : r.authorTitle ? staffTitleLabel[r.authorTitle] : "Clinic"}</Badge>
                          <span className="text-xs text-muted">{timeAgo(r.createdAt)}</span>
                        </div>
                        <p className="text-sm leading-relaxed">{r.content}</p>
                      </div>
                    </div>
                  ))}
                  {(isAuthor || user?.clinicId === a.clinicId) && q.status !== "RESOLVED" && (
                    <ReplyBox onSend={(t) => run(() => api(`/api/answers/${a.id}/replies`, { method: "POST", json: { content: t } }), "Reply posted")} />
                  )}
                </div>
              )}
            </motion.div>
          ))}

          {canAnswer && (
            <form onSubmit={postAnswer} className="bg-surface border border-border rounded-3xl overflow-hidden">
              <div className="px-6 pt-5 pb-4 flex items-center gap-3">
                <Avatar name={user?.fullName ?? "Vet"} dark />
                <div>
                  <div className="font-bold">Answer as {user?.clinicName}</div>
                  <div className="text-xs text-muted">The owner will get an email with your answer.</div>
                </div>
              </div>
              <div className="px-6 pb-5">
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  rows={5}
                  required
                  placeholder="Give clear, practical advice. Tell the owner when they should bring the pet in."
                  aria-label="Your answer"
                  className="w-full rounded-xl border border-border px-4 py-3 outline-none focus:border-primary focus:ring-4 focus:ring-aqua-light resize-y"
                />
              </div>
              <div className="flex justify-end px-6 py-4 border-t border-border bg-background">
                <Button type="submit" loading={posting}>Post answer</Button>
              </div>
            </form>
          )}
          {isClinic && q.targetClinicId && q.targetClinicId !== user?.clinicId && (
            <Alert>This question was asked to {q.targetClinicName}, so only they can answer.</Alert>
          )}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          {isMod && (
            <div className="bg-surface border border-[#FECACA] rounded-3xl p-6 flex flex-col gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#FEF2F2] flex items-center justify-center"><ShieldAlert size={20} className="text-danger" /></span>
              <h3 className="font-bold text-lg">Moderator tools</h3>
              <p className="text-sm text-muted">Hide this question if it&apos;s spam, offensive or not about pet care. Hidden posts can be restored from Moderation.</p>
              <Button variant="danger" full onClick={() => setHideTarget({ kind: "question" })}>
                <EyeOff size={17} /> Hide this question
              </Button>
            </div>
          )}
          {isAuthor && q.status !== "RESOLVED" && (
            <div className="bg-surface border border-border rounded-3xl p-6 flex flex-col gap-3">
              <h3 className="font-bold text-lg">Is your problem solved?</h3>
              <p className="text-sm text-muted">Mark it resolved so other owners know which answer helped.</p>
              <Button full onClick={() => setConfirmResolve(true)} disabled={q.answers.length === 0}>
                <CheckCircle2 size={18} /> Mark as resolved
              </Button>
            </div>
          )}
          {isAuthor && q.status === "RESOLVED" && <Alert type="success">You marked this question as resolved.</Alert>}
          {isAuthor && (
            <div className="relative overflow-hidden bg-primary-dark rounded-3xl p-6 flex flex-col gap-3">
              <MessageCircle className="text-aqua-light" size={26} />
              <h3 className="font-bold text-lg text-white">Need to share private details?</h3>
              <p className="text-sm text-aqua-light">Start a private chat with a clinic about this question.</p>
              <LinkButton href={`/messages/new?questionId=${q.id}${q.pet ? `&petId=${q.pet.id}` : ""}`} variant="secondary" full>
                Message a clinic
              </LinkButton>
            </div>
          )}
          {!user && (
            <div className="bg-surface border border-border rounded-3xl p-6 flex flex-col gap-3">
              <h3 className="font-bold text-lg">Have a similar problem?</h3>
              <p className="text-sm text-muted">Create a free account and ask verified clinics.</p>
              <LinkButton href="/register" full>Create a free account</LinkButton>
            </div>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirmResolve}
        onClose={() => setConfirmResolve(false)}
        onConfirm={resolve}
        loading={resolving}
        tone="teal"
        title="Mark as resolved?"
        message="Clinics will stop answering and the question will show as resolved to other owners."
        confirmText="Mark as resolved"
      />

      <ConfirmDialog
        open={!!hideTarget}
        onClose={() => setHideTarget(null)}
        onConfirm={hide}
        loading={hiding}
        title={hideTarget?.kind === "question" ? "Hide this question?" : `Hide ${hideTarget?.kind === "answer" ? hideTarget.name : ""}'s answer?`}
        message={hideTarget?.kind === "question"
          ? "It disappears from the public list for everyone. You can restore it later from Moderation."
          : "The answer disappears from this question for everyone. You can restore it later from Moderation."}
        confirmText={hideTarget?.kind === "question" ? "Hide question" : "Hide answer"}
      />
    </AppShell>
  );
}

export default function QuestionPage() {
  return (
    <Suspense fallback={null}>
      <QuestionPageContent />
    </Suspense>
  );
}
