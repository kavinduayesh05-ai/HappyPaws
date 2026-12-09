"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, Stethoscope } from "lucide-react";
import AppShell from "@/components/AppShell";
import PageHeader from "@/components/ui/PageHeader";
import QuestionCard from "@/components/questions/QuestionCard";
import EmptyState from "@/components/ui/EmptyState";
import Button, { LinkButton } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { categories } from "@/lib/labels";
import type { PageResponse, QuestionCategory, QuestionSummary } from "@/lib/types";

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

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("category") as QuestionCategory | null;
    if (c && categories.some((x) => x.value === c)) setCategory(c);
    setReady(true);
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

  return (
    <AppShell
      header={
        <PageHeader
          title="Community questions"
          description="Real questions from pet owners, answered by verified veterinary clinics."
          actions={canAsk && <LinkButton href="/questions/ask"><Plus size={18} /> Ask a question</LinkButton>}
        />
      }
    >
      <div className="grid lg:grid-cols-[230px_1fr] gap-8">
        <aside className="lg:sticky lg:top-24 self-start">
          <p className="hidden lg:block text-xs font-bold tracking-wider text-muted uppercase mb-3 px-3.5">Topics</p>
          <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1">
            {[{ value: null, label: "All topics" }, ...categories].map((c) => (
              <button
                key={c.label}
                onClick={() => setCategory(c.value as QuestionCategory | null)}
                className={`shrink-0 text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  category === c.value ? "bg-aqua-light text-primary-dark" : "text-heading hover:bg-surface"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </aside>

        <section className="flex flex-col gap-4 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            {isOwner && (
              <div className="flex bg-surface border border-border rounded-xl p-1">
                {(["all", "mine"] as Tab[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${tab === t ? "bg-primary-dark text-white" : "text-muted hover:text-heading"}`}
                  >
                    {t === "all" ? "All questions" : "My questions"}
                  </button>
                ))}
              </div>
            )}
            <div className="relative flex-1 min-w-[220px]">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search loaded questions…"
                aria-label="Search questions"
                className="w-full min-h-11 rounded-xl bg-surface border border-border pl-10 pr-4 text-[15px] outline-none focus:border-primary focus:ring-4 focus:ring-aqua-light"
              />
            </div>
            {!loading && <span className="text-sm text-muted">{total} {total === 1 ? "question" : "questions"}</span>}
          </div>

          {loading ? (
            [0, 1, 2].map((i) => <CardSkeleton key={i} />)
          ) : visible.length === 0 ? (
            <EmptyState
              icon={Stethoscope}
              title={search ? "No matching questions" : "No questions here yet"}
              text={search ? "Try a different word, or clear the search." : "Be the first to ask the clinics about this topic."}
              action={canAsk && !search ? <LinkButton href="/questions/ask"><Plus size={18} /> Ask a question</LinkButton> : undefined}
            />
          ) : (
            visible.map((q, i) => <QuestionCard key={q.id} q={q} index={i} />)
          )}

          {!loading && tab === "all" && !search && page + 1 < totalPages && (
            <Button variant="secondary" loading={loadingMore} onClick={() => load(page + 1, true)} className="self-center">
              Load more questions
            </Button>
          )}
        </section>
      </div>
    </AppShell>
  );
}
