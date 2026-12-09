"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, Check, CheckCheck, ExternalLink, Lock, MessageCircle, PawPrint, Plus, Search, SendHorizontal, Stethoscope } from "lucide-react";
import type { StompSubscription } from "@stomp/stompjs";
import AppNav from "@/components/AppNav";
import RequireAuth from "@/components/RequireAuth";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Avatar from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { useStomp } from "@/lib/useStomp";
import type { ConversationSummary, MessageResponse } from "@/lib/types";

type Subscribe = <T>(destination: string, handler: (body: T) => void) => StompSubscription | null;

const dayLabel = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: d.getFullYear() === today.getFullYear() ? undefined : "numeric",
  });
};

const clock = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

function Thread({ conv, connected, subscribe, onChanged, onBack }: {
  conv: ConversationSummary; connected: boolean; subscribe: Subscribe; onChanged: () => void; onBack: () => void;
}) {
  const { user } = useAuth();
  const toast = useToast();
  const isOwner = user?.role === "OWNER";
  const [messages, setMessages] = useState<MessageResponse[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [closing, setClosing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const first = useRef(true);

  const other = isOwner ? conv.clinicName : conv.ownerName;

  const fetchMessages = useCallback(
    () => api<MessageResponse[]>(`/api/conversations/${conv.id}/messages`).then(setMessages),
    [conv.id],
  );

  const add = useCallback((m: MessageResponse) => {
    setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
  }, []);

  useEffect(() => {
    fetchMessages()
      .then(onChanged)
      .catch((e) => toast("error", e.message))
      .finally(() => setLoaded(true));
  }, [fetchMessages, onChanged, toast]);

  useEffect(() => {
    if (!connected) return;
    const sub = subscribe<MessageResponse>(`/topic/conversations/${conv.id}`, (m) => {
      if (m && typeof m.id === "number" && typeof m.content === "string") {
        add(m);
        if (m.senderId !== user?.id) fetchMessages().then(onChanged).catch(() => {});
      } else {
        fetchMessages().catch(() => {});
      }
    });
    return () => sub?.unsubscribe();
  }, [connected, conv.id, subscribe, add, fetchMessages, onChanged, user?.id]);

  useEffect(() => {
    if (connected) return;
    const t = setInterval(() => fetchMessages().catch(() => {}), 8000);
    return () => clearInterval(t);
  }, [connected, fetchMessages]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !loaded) return;
    el.scrollTo({ top: el.scrollHeight, behavior: first.current ? "auto" : "smooth" });
    first.current = false;
  }, [messages.length, loaded]);

  const send = async () => {
    const content = text.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      const m = await api<MessageResponse>(`/api/conversations/${conv.id}/messages`, { method: "POST", json: { content } });
      add(m);
      setText("");
      onChanged();
      boxRef.current?.focus();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Message not sent");
    } finally {
      setSending(false);
    }
  };

  const close = async () => {
    setClosing(true);
    try {
      await api(`/api/conversations/${conv.id}/close`, { method: "PUT" });
      toast("success", "Conversation closed");
      onChanged();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Couldn't close conversation");
    } finally {
      setClosing(false);
      setConfirmClose(false);
    }
  };

  return (
    <>
      <header className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-border bg-surface">
        <button onClick={onBack} aria-label="Back to conversations" className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-muted hover:bg-background">
          <ArrowLeft size={19} />
        </button>
        <Avatar name={other} size={42} dark={isOwner} />
        <div className="min-w-0 flex-1">
          <div className="font-bold truncate flex items-center gap-1.5">
            {other}
            {isOwner && <Stethoscope size={14} className="text-primary shrink-0" />}
          </div>
          <div className="text-xs text-muted truncate">
            {conv.petName && (<><PawPrint size={12} className="inline -mt-0.5" /> {conv.petName} · </>)}
            {conv.subject}
          </div>
        </div>
        {conv.questionId && (
          <Link href={`/questions/${conv.questionId}`} className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-primary-dark hover:underline px-2">
            View question <ExternalLink size={14} />
          </Link>
        )}
        {conv.status === "OPEN" ? (
          <Button size="sm" variant="ghost" onClick={() => setConfirmClose(true)}><Lock size={15} /> Close</Button>
        ) : (
          <Badge tone="neutral">Closed</Badge>
        )}
      </header>

      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4 bg-background bg-[radial-gradient(#DCE7E9_1px,transparent_1px)] [background-size:22px_22px]">
        {!loaded ? (
          <div className="flex flex-col gap-3 py-2">
            <Skeleton className="h-12 w-2/3 rounded-2xl" />
            <Skeleton className="h-16 w-1/2 rounded-2xl self-end" />
            <Skeleton className="h-10 w-3/5 rounded-2xl" />
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center text-sm text-muted py-10">No messages yet. Say hello 👋</p>
        ) : (
          messages.map((m, i) => {
            const prev = messages[i - 1];
            const mine = m.senderId === user?.id;
            const newDay = !prev || new Date(prev.sentAt).toDateString() !== new Date(m.sentAt).toDateString();
            const grouped = !newDay && prev.senderId === m.senderId && Date.parse(m.sentAt) - Date.parse(prev.sentAt) < 5 * 60000;
            const fromClinic = m.senderRole === "CLINIC_ADMIN" || m.senderRole === "CLINIC_STAFF";
            return (
              <div key={m.id}>
                {newDay && (
                  <div className="flex justify-center my-4">
                    <span className="text-xs font-semibold text-muted bg-surface border border-border rounded-full px-3 py-1">{dayLabel(m.sentAt)}</span>
                  </div>
                )}
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${mine ? "justify-end" : "justify-start"} ${grouped ? "mt-1" : "mt-3"}`}
                >
                  <div className={`max-w-[80%] sm:max-w-[65%] flex flex-col ${mine ? "items-end" : "items-start"}`}>
                    {!grouped && !mine && (
                      <span className="text-xs font-semibold text-muted mb-1 px-1">
                        {m.senderName}{fromClinic && isOwner ? ` · ${conv.clinicName}` : ""}
                      </span>
                    )}
                    <div className={`px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap break-words shadow-sm ${
                      mine ? "bg-primary-dark text-white rounded-2xl rounded-br-md" : "bg-surface border border-border text-heading rounded-2xl rounded-bl-md"
                    }`}>
                      {m.content}
                    </div>
                    <span className="flex items-center gap-1 text-[11px] text-muted mt-1 px-1">
                      {clock(m.sentAt)}
                      {mine && (m.readAt ? <><CheckCheck size={14} className="text-primary" /> Seen</> : <Check size={14} />)}
                    </span>
                  </div>
                </motion.div>
              </div>
            );
          })
        )}
      </div>

      {conv.status === "OPEN" ? (
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="border-t border-border bg-surface p-3 sm:p-4">
          <div className="flex items-end gap-2">
            <textarea
              ref={boxRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              maxLength={5000}
              placeholder="Write a message…"
              aria-label="Message"
              className="flex-1 resize-none field-sizing-content min-h-11 max-h-40 rounded-2xl border border-border bg-background px-4 py-2.5 text-[15px] outline-none focus:border-primary focus:bg-surface focus:ring-4 focus:ring-aqua-light"
            />
            <motion.button
              whileTap={{ scale: 0.9 }}
              type="submit"
              disabled={!text.trim() || sending}
              aria-label="Send message"
              className="w-11 h-11 shrink-0 rounded-2xl bg-primary-dark hover:bg-primary text-white flex items-center justify-center disabled:opacity-40 transition-colors"
            >
              <SendHorizontal size={19} />
            </motion.button>
          </div>
          <p className="hidden sm:block text-[11px] text-muted mt-1.5 px-1">Enter to send · Shift + Enter for a new line</p>
        </form>
      ) : (
        <div className="border-t border-border bg-surface py-4 flex items-center justify-center gap-2 text-sm text-muted">
          <Lock size={15} /> This conversation is closed.
        </div>
      )}

      <ConfirmDialog
        open={confirmClose}
        onClose={() => setConfirmClose(false)}
        onConfirm={close}
        loading={closing}
        title="Close this conversation?"
        message="Neither side will be able to send new messages. The history stays visible."
        confirmText="Close conversation"
      />
    </>
  );
}

function Inbox() {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const activeId = Number(params.get("c")) || null;
  const isOwner = user?.role === "OWNER";
  const { connected, subscribe } = useStomp();
  const [items, setItems] = useState<ConversationSummary[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<"OPEN" | "CLOSED">("OPEN");
  const [search, setSearch] = useState("");

  const load = useCallback(() => {
    api<ConversationSummary[]>("/api/conversations")
      .then(setItems)
      .catch((e) => toast("error", e.message))
      .finally(() => setLoaded(true));
  }, [toast]);

  useEffect(load, [load]);

  useEffect(() => {
    if (connected) return;
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, [connected, load]);

  const clinicId = (user as unknown as { clinicId?: number | null } | null)?.clinicId ?? items[0]?.clinicId ?? null;
  const inboxTopic = !user ? null : isOwner ? `/topic/users/${user.id}/inbox` : clinicId ? `/topic/clinics/${clinicId}/inbox` : null;

  useEffect(() => {
    if (!connected || !inboxTopic) return;
    const sub = subscribe(inboxTopic, () => load());
    return () => sub?.unsubscribe();
  }, [connected, inboxTopic, subscribe, load]);

  const active = items.find((c) => c.id === activeId) ?? null;
  const select = (id: number | null) => router.replace(id ? `/messages?c=${id}` : "/messages", { scroll: false });

  const list = useMemo(() => {
    const s = search.trim().toLowerCase();
    return items
      .filter((c) => c.status === tab)
      .filter((c) => !s || [c.subject, c.ownerName, c.clinicName, c.petName ?? ""].some((v) => v.toLowerCase().includes(s)))
      .sort((a, b) => (b.lastMessageAt ?? "").localeCompare(a.lastMessageAt ?? ""));
  }, [items, tab, search]);

  const unreadTotal = items.reduce((n, c) => n + (c.id === activeId ? 0 : c.unreadCount), 0);
  const countOf = (s: "OPEN" | "CLOSED") => items.filter((c) => c.status === s).length;

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6">
      <div className="h-[calc(100dvh-8.75rem)] md:h-[calc(100dvh-7.25rem)] min-h-[480px] bg-surface border border-border rounded-3xl overflow-hidden grid md:grid-cols-[340px_1fr] shadow-[0_20px_60px_rgba(20,37,54,0.08)]">
        <aside className={`${activeId ? "hidden md:flex" : "flex"} flex-col min-h-0 border-r border-border`}>
          <div className="relative overflow-hidden bg-primary-dark text-white px-5 pt-5 pb-4">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <h1 className="text-xl font-extrabold">Messages</h1>
                <p className="text-sm text-white/70 mt-0.5">{unreadTotal > 0 ? `${unreadTotal} unread` : "You're all caught up"}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold bg-white/10 rounded-full px-2.5 py-1">
                  <span className={`w-2 h-2 rounded-full ${connected ? "bg-[#34D399] animate-pulse" : "bg-white/40"}`} />
                  {connected ? "Live" : "Connecting"}
                </span>
                {isOwner && (
                  <Link href="/messages/new" aria-label="New conversation" className="w-9 h-9 rounded-xl bg-secondary hover:bg-[#1A9C94] flex items-center justify-center transition-colors">
                    <Plus size={19} />
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="px-4 pt-4 pb-3 flex flex-col gap-3 border-b border-border">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search conversations…"
                aria-label="Search conversations"
                className="w-full h-10 rounded-xl border border-border bg-background pl-10 pr-3 text-sm outline-none focus:border-primary focus:bg-surface focus:ring-4 focus:ring-aqua-light"
              />
            </div>
            <div className="grid grid-cols-2 bg-background border border-border rounded-xl p-1">
              {(["OPEN", "CLOSED"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setTab(s)}
                  className={`py-1.5 rounded-lg text-sm font-bold transition-colors ${tab === s ? "bg-surface shadow-sm text-heading" : "text-muted hover:text-heading"}`}
                >
                  {s === "OPEN" ? "Open" : "Closed"} <span className="text-xs text-muted">{countOf(s)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto">
            {!loaded ? (
              <div className="p-4 flex flex-col gap-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div>
            ) : list.length === 0 ? (
              <div className="px-6 py-12 text-center flex flex-col items-center gap-3">
                <span className="w-14 h-14 rounded-2xl bg-aqua-light flex items-center justify-center"><MessageCircle size={24} className="text-primary-dark" /></span>
                <p className="font-bold">{search ? "No matches" : tab === "OPEN" ? "No conversations yet" : "No closed conversations"}</p>
                <p className="text-sm text-muted">
                  {isOwner ? "Message a clinic privately about your pet." : "When pet owners message your clinic, chats appear here."}
                </p>
                {isOwner && tab === "OPEN" && !search && (
                  <Link href="/messages/new" className="mt-1 inline-flex items-center gap-1.5 min-h-10 px-4 rounded-xl bg-primary-dark hover:bg-primary text-white text-sm font-bold">
                    <Plus size={16} /> New conversation
                  </Link>
                )}
              </div>
            ) : (
              <ul>
                {list.map((c, i) => {
                  const other = isOwner ? c.clinicName : c.ownerName;
                  const unread = c.id === activeId ? 0 : c.unreadCount;
                  const on = c.id === activeId;
                  return (
                    <motion.li key={c.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 10) * 0.03 }}>
                      <button
                        onClick={() => select(c.id)}
                        className={`w-full text-left flex gap-3 px-4 py-3.5 border-l-[3px] transition-colors ${on ? "bg-blue-light border-l-primary" : "border-l-transparent hover:bg-background"}`}
                      >
                        <Avatar name={other} size={44} dark={isOwner} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className={`truncate ${unread ? "font-extrabold" : "font-bold"}`}>{other}</span>
                            <span className="text-[11px] text-muted shrink-0">{c.lastMessageAt ? timeAgo(c.lastMessageAt) : ""}</span>
                          </div>
                          <div className="text-xs font-semibold text-primary-dark truncate">
                            {c.petName ? `${c.petName} · ` : ""}{c.subject}
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-0.5">
                            <span className={`text-sm truncate ${unread ? "text-heading font-semibold" : "text-muted"}`}>{c.lastMessage ?? "No messages yet"}</span>
                            {unread > 0 && (
                              <span className="shrink-0 min-w-5 h-5 px-1.5 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center">{unread}</span>
                            )}
                          </div>
                        </div>
                      </button>
                    </motion.li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        <section className={`${activeId ? "flex" : "hidden md:flex"} flex-col min-h-0 min-w-0`}>
          {active ? (
            <Thread key={active.id} conv={active} connected={connected} subscribe={subscribe} onChanged={load} onBack={() => select(null)} />
          ) : activeId && loaded ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center px-6">
              <p className="font-bold">Conversation not found</p>
              <button onClick={() => select(null)} className="text-sm font-semibold text-primary-dark hover:underline">Back to messages</button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-6 bg-background bg-[radial-gradient(#DCE7E9_1px,transparent_1px)] [background-size:22px_22px]">
              <motion.span
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-20 h-20 rounded-3xl bg-aqua-light flex items-center justify-center animate-float"
              >
                <MessageCircle size={34} className="text-primary-dark" />
              </motion.span>
              <div>
                <p className="text-lg font-extrabold">Pick a conversation</p>
                <p className="text-sm text-muted mt-1 max-w-xs">
                  {isOwner ? "Choose a chat on the left, or start a private conversation with a clinic." : "Choose a chat on the left to reply to a pet owner."}
                </p>
              </div>
              {isOwner && (
                <Link href="/messages/new" className="inline-flex items-center gap-1.5 min-h-11 px-5 rounded-xl bg-primary-dark hover:bg-primary text-white font-bold">
                  <Plus size={17} /> New conversation
                </Link>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function MessagesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppNav />
      <RequireAuth roles={["OWNER", "CLINIC_ADMIN", "CLINIC_STAFF"]}>
        <Suspense fallback={null}>
          <Inbox />
        </Suspense>
      </RequireAuth>
    </div>
  );
}
