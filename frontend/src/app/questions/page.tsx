"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Building2, CheckCircle2, MessageCircleQuestion, PawPrint, Plus, Search, ShieldCheck, Stethoscope } from "lucide-react";
import AppNav from "@/components/AppNav";
import QuestionCard from "@/components/questions/QuestionCard";
import Button, { LinkButton } from "@/components/ui/Button";
import Avatar from "@/components/ui/Avatar";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { categories } from "@/lib/labels";
import { topicStyle } from "@/lib/topicStyle";
import type { PageResponse, PublicClinic, QuestionCategory, QuestionSummary } from "@/lib/types";

type Tab = "all" | "mine";

export default function QuestionsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const isOwner = user?.role === "OWNER";
  const canAsk = !user || isOwner;

  const [category, setCategory] = useState<QuestionCategory | null>(null);
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<QuestionSummary[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [ready, setReady] = useState(false);
  const [clinics, setClinics] = useState<PublicClinic[]>([]);
  const [stats, setStats] = useState<{ total: number; answered: number } | null>(null);

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("category") as QuestionCategory | null;
    if (c && categories.some((x) => x.value === c)) setCategory(c);
    setReady(true);
    api<PublicClinic[]>("/api/clinics").then(setClinics).catch(() => {});
    api<PageResponse<QuestionSummary>>("/api/questions?page=0&size=50")
      .then((r) => setStats({ total: r.totalElements, answered: r.content.filter((q) => q.answerCount > 0).length }))
      .catch(() => {});
  }, []);

  const load = useCallback(
    async (p: number, append: boolean) => {
      append ? setLoadingMore(true) : setLoading(true);
      try {
        if (tab === "mine") {
          const mine = await api<QuestionSummary[]>("/api/owner/questions");
          const list = category ? mine.filter((q) => q.category === category) : mine;
          setItems(list);
          setTotal(list.length);
          setTotalPages(1);
          setPage(0);
        } else {
          const res = await api<PageResponse<QuestionSummary>>(`/api/questions?page=${p}&size=10${category ? `&category=${category}` : ""}`);
          setItems((prev) => (append ? [...prev, ...res.content] : res.content));
          setTotal(res.totalElements);
          setTotalPages(res.totalPages);
          setPage(res.page);
        }
      } catch (e) {
        toast("error", e instanceof Error ? e.message : "Couldn't load questions");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [category, tab, toast]
  );

  useEffect(() => {
    if (!ready) return;
    load(0, false);
    window.history.replaceState(null, "", category ? `/questions?category=${category}` : "/questions");
  }, [ready, load, category]);

  const visible = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return items;
    return items.filter((q) => q.title.toLowerCase().includes(s) || q.excerpt.toLowerCase().includes(s));
  }, [items, search]);

  const topics = [{ value: null as QuestionCategory | null, label: "All topics" }, ...categories];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppNav />

      <section className="relative overflow-hidden bg-primary-dark">
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(#fff 1.5px, transparent 1.5px)", backgroundSize: "22px 22px" }} />
        <PawPrint aria-hidden="true" size={260} className="absolute -right-10 -bottom-16 text-primary rotate-[-18deg]" />
        <PawPrint aria-hidden="true" size={90} className="absolute right-[30%] -top-6 text-primary rotate-12" />

        <div className="relative max-w-6xl mx-auto px-6 pt-12 pb-20">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[13px] font-bold text-aqua-light bg-white/10 border border-white/15 rounded-full px-3.5 py-1.5">
              <ShieldCheck size={15} /> Answered by verified clinics only
            </span>
            <h1 className="mt-4 text-[34px] md:text-[44px] font-extrabold tracking-tight text-white leading-[1.1]">
              Ask a vet. Learn from every answer.
            </h1>
            <p className="mt-3 text-[17px] text-aqua-light/90 leading-relaxed">
              Browse real questions from Sri Lankan pet owners, or ask your own and get advice from registered clinics.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.08 }} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-3xl">
            <div className="relative flex-1">
              <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search questions, e.g. vomiting, ticks, kitten vaccines"
                aria-label="Search questions"
                className="w-full h-14 rounded-2xl bg-white pl-12 pr-4 text-[16px] outline-none shadow-[0_10px_30px_rgba(0,0,0,0.18)] focus:ring-4 focus:ring-secondary/40"
              />
            </div>
            {canAsk && (
              <Link href="/questions/ask" className="h-14 inline-flex items-center justify-center gap-2 px-6 rounded-2xl bg-secondary hover:bg-[#1A9C94] text-white font-bold shadow-[0_10px_30px_rgba(0,0,0,0.18)] transition-colors">
                <Plus size={19} /> Ask a question
              </Link>
            )}
          </motion.div>

          {stats && (
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
              {[
                { Icon: MessageCircleQuestion, value: stats.total, label: stats.total === 1 ? "question asked" : "questions asked" },
                { Icon: CheckCircle2, value: stats.answered, label: "answered by vets" },
                { Icon: Building2, value: clinics.length, label: clinics.length === 1 ? "verified clinic" : "verified clinics" },
              ].map(({ Icon, value, label }) => (
                <div key={label} className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center"><Icon size={18} className="text-aqua-light" /></span>
                  <span className="text-white"><b className="text-lg">{value}</b> <span className="text-aqua-light/90 text-sm">{label}</span></span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="relative max-w-6xl w-full mx-auto px-6 -mt-9">
        <div className="bg-surface border border-border rounded-2xl p-2 shadow-[0_12px_30px_-10px_rgba(20,37,54,0.18)] flex gap-1.5 overflow-x-auto">
          {topics.map((c) => {
            const s = topicStyle[c.value ?? "ALL"];
            const active = category === c.value;
            return (
              <button
                key={c.label}
                onClick={() => setCategory(c.value)}
                className={`shrink-0 flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-xl text-sm font-bold transition-all ${active ? "bg-primary-dark text-white shadow-md" : "text-heading hover:bg-blue-light"}`}
              >
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${active ? "bg-white/15" : s.bg}`}>
                  <s.Icon size={16} className={active ? "text-white" : s.fg} />
                </span>
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 grid lg:grid-cols-[1fr_320px] gap-8 items-start">
        <section className="flex flex-col gap-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold">
                {tab === "mine" ? "My questions" : category ? categories.find((c) => c.value === category)?.label : "Latest questions"}
              </h2>
              {!loading && <p className="text-sm text-muted">{search ? `${visible.length} matching` : `${total} ${total === 1 ? "question" : "questions"}`}</p>}
            </div>
            {isOwner && (
              <div className="flex bg-surface border border-border rounded-xl p-1">
                {(["all", "mine"] as Tab[]).map((t) => (
                  <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${tab === t ? "bg-aqua-light text-primary-dark" : "text-muted hover:text-heading"}`}>
                    {t === "all" ? "All" : "Mine"}
                  </button>
                ))}
              </div>
            )}
          </div>

          {loading ? (
            [0, 1, 2].map((i) => <CardSkeleton key={i} />)
          ) : visible.length === 0 ? (
            <div className="bg-surface border border-dashed border-[#B9D9D6] rounded-2xl px-6 py-10 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
              <span className="w-14 h-14 shrink-0 rounded-2xl bg-aqua-light flex items-center justify-center">
                <Stethoscope size={26} className="text-primary-dark" />
              </span>
              <div className="flex-1">
                <p className="font-bold">{search ? "No questions match your search" : "No questions in this topic yet"}</p>
                <p className="text-sm text-muted mt-0.5">{search ? "Try a different word, or browse all topics." : "Be the first to ask, and help the next pet owner too."}</p>
              </div>
              {canAsk && !search && <LinkButton href="/questions/ask" size="sm"><Plus size={16} /> Ask now</LinkButton>}
            </div>
          ) : (
            visible.map((q, i) => <QuestionCard key={q.id} q={q} index={i} />)
          )}

          {!loading && tab === "all" && !search && page + 1 < totalPages && (
            <Button variant="secondary" loading={loadingMore} onClick={() => load(page + 1, true)} className="self-center mt-2">
              Load more questions
            </Button>
          )}
        </section>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
          {canAsk && (
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary-dark p-6 text-white">
              <PawPrint aria-hidden="true" size={120} className="absolute -right-6 -bottom-8 text-white/10 rotate-[-15deg]" />
              <span className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center"><Stethoscope size={22} /></span>
              <h3 className="mt-4 text-lg font-extrabold">Worried about your pet?</h3>
              <p className="mt-1 text-sm text-aqua-light leading-relaxed">Ask once and every verified clinic can reply. You&apos;ll get an email when they do.</p>
              <Link href="/questions/ask" className="mt-5 inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-white text-primary-dark font-bold hover:bg-aqua-light transition-colors">
                Ask the clinics <ArrowRight size={17} />
              </Link>
            </div>
          )}

          <div className="bg-surface border border-border rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold">Verified clinics</h3>
              <ShieldCheck size={18} className="text-primary" />
            </div>
            {clinics.length === 0 ? (
              <p className="text-sm text-muted">Clinics appear here once they&apos;re approved.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {clinics.slice(0, 5).map((c) => (
                  <li key={c.id} className="flex items-center gap-3 rounded-xl p-2 -mx-2 hover:bg-blue-light transition-colors">
                    <Avatar name={c.name} size={38} />
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate">{c.name}</div>
                      <div className="text-xs text-muted">{c.district}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-surface border border-border rounded-3xl p-6">
            <h3 className="font-extrabold mb-4">How answers work</h3>
            <ol className="flex flex-col gap-4">
              {[
                ["Ask your question", "Add your pet so vets see age and breed."],
                ["Vets comment", "Only approved clinics can answer."],
                ["Follow up privately", "Reply, mark helpful, or chat 1-to-1."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-3">
                  <span className="w-7 h-7 shrink-0 rounded-full bg-aqua-light text-primary-dark text-sm font-extrabold flex items-center justify-center">{i + 1}</span>
                  <div>
                    <div className="text-sm font-bold">{t}</div>
                    <div className="text-xs text-muted mt-0.5">{d}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="max-w-6xl mx-auto px-6 py-5 text-sm text-muted">© 2026 Happy Paws · Verified veterinary advice in Sri Lanka</div>
      </footer>
    </div>
  );
}
