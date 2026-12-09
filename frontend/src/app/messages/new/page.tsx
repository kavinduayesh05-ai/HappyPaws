"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { AlertTriangle, Building2, Check, Lock, MapPin, MessageCirclePlus, PawPrint, Search, SendHorizontal, Stethoscope } from "lucide-react";
import AppNav from "@/components/AppNav";
import RequireAuth from "@/components/RequireAuth";
import HeroHeader from "@/components/ui/HeroHeader";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Avatar from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/context/ToastContext";
import { api, ApiError } from "@/lib/api";
import type { ConversationSummary, Pet, PublicClinic } from "@/lib/types";

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <span className="w-7 h-7 rounded-lg bg-primary-dark text-white text-sm font-bold flex items-center justify-center">{n}</span>
        <h2 className="font-extrabold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function NewConversation() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const questionId = Number(params.get("questionId")) || null;
  const [clinics, setClinics] = useState<PublicClinic[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [clinicId, setClinicId] = useState<number | null>(Number(params.get("clinicId")) || null);
  const [petId, setPetId] = useState<number | null>(Number(params.get("petId")) || null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);

  useEffect(() => {
    Promise.all([
      api<PublicClinic[] | { content: PublicClinic[] }>("/api/clinics"),
      api<Pet[]>("/api/pets"),
      questionId ? api<{ title: string }>(`/api/questions/${questionId}`).catch(() => null) : Promise.resolve(null),
    ])
      .then(([c, p, q]) => {
        setClinics(Array.isArray(c) ? c : c.content ?? []);
        setPets(p);
        if (q?.title) setSubject((s) => s || `About: ${q.title}`.slice(0, 150));
      })
      .catch((e) => toast("error", e.message))
      .finally(() => setLoaded(true));
  }, [questionId, toast]);

  const shown = useMemo(() => {
    const s = query.trim().toLowerCase();
    return clinics.filter((c) => !s || [c.name, c.district, c.servicesOffered ?? ""].some((v) => v.toLowerCase().includes(s)));
  }, [clinics, query]);

  const chosen = clinics.find((c) => c.id === clinicId);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    if (!clinicId) {
      toast("error", "Choose a clinic first");
      return;
    }
    setSending(true);
    try {
      const c = await api<ConversationSummary>("/api/conversations", {
        method: "POST",
        json: { clinicId, petId, questionId, subject, message },
      });
      toast("success", `Message sent to ${c.clinicName}`);
      router.push(`/messages?c=${c.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      toast("error", err instanceof Error ? err.message : "Couldn't send message");
      setSending(false);
    }
  };

  return (
    <>
      <HeroHeader
        compact
        eyebrow={{ Icon: Lock, text: "Private conversation" }}
        title="Message a clinic"
        description="Talk one-to-one with a clinic's vets. Only you and the clinic's team can see this chat."
        breadcrumbs={[{ href: "/messages", label: "Messages" }]}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 grid lg:grid-cols-[1fr_320px] gap-8 items-start">
        <form onSubmit={submit} className="bg-surface border border-border rounded-3xl p-6 sm:p-8 flex flex-col gap-8">
          <Step n={1} title="Choose a clinic">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, district or service…"
                aria-label="Search clinics"
                className="w-full h-11 rounded-xl border border-border bg-background pl-10 pr-3 text-sm outline-none focus:border-primary focus:bg-surface focus:ring-4 focus:ring-aqua-light"
              />
            </div>
            {!loaded ? (
              <div className="grid sm:grid-cols-2 gap-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div>
            ) : shown.length === 0 ? (
              <p className="text-sm text-muted py-6 text-center border border-dashed border-border rounded-2xl">
                {clinics.length ? "No clinics match your search." : "No approved clinics yet."}
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
                {shown.map((c) => {
                  const on = c.id === clinicId;
                  return (
                    <motion.button
                      type="button"
                      key={c.id}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setClinicId(c.id)}
                      aria-pressed={on}
                      className={`relative text-left flex gap-3 rounded-2xl border-2 p-3.5 transition-colors ${on ? "border-primary bg-blue-light" : "border-border hover:border-secondary"}`}
                    >
                      <Avatar name={c.name} size={42} dark />
                      <div className="min-w-0 pr-6">
                        <div className="font-bold truncate">{c.name}</div>
                        <div className="text-xs text-muted flex items-center gap-1 truncate"><MapPin size={12} /> {c.district}</div>
                        {c.servicesOffered && <div className="text-xs text-muted truncate mt-0.5">{c.servicesOffered}</div>}
                      </div>
                      {on && (
                        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-3 right-3 w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center">
                          <Check size={14} strokeWidth={3} />
                        </motion.span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            )}
          </Step>

          <Step n={2} title="Which pet is this about?">
            <div className="flex flex-wrap gap-2">
              {[{ id: null as number | null, name: "No specific pet" }, ...pets.map((p) => ({ id: p.id as number | null, name: p.name }))].map((p) => {
                const on = petId === p.id;
                return (
                  <button
                    type="button"
                    key={p.id ?? "none"}
                    onClick={() => setPetId(p.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-sm font-bold transition-colors ${on ? "bg-primary-dark border-primary-dark text-white" : "border-border text-muted hover:text-heading hover:border-secondary"}`}
                  >
                    {p.id && <PawPrint size={14} />} {p.name}
                  </button>
                );
              })}
            </div>
          </Step>

          <Step n={3} title="Your message">
            <Input
              label="Subject"
              name="subject"
              required
              maxLength={150}
              placeholder="e.g. Follow-up on Bruno's skin rash"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              error={errors.subject}
            />
            <Textarea
              label="Message"
              name="message"
              required
              rows={5}
              maxLength={5000}
              placeholder="Describe what's happening, how long it's been going on, and anything you've already tried."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              error={errors.message}
            />
          </Step>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
            <p className="text-sm text-muted pt-4">
              {chosen ? <>Sending to <b className="text-heading">{chosen.name}</b></> : "No clinic selected yet"}
            </p>
            <Button type="submit" loading={sending} disabled={!clinicId || !subject.trim() || !message.trim()} className="mt-4">
              <SendHorizontal size={17} /> Send message
            </Button>
          </div>
        </form>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="bg-surface border border-border rounded-3xl p-6">
            <h3 className="font-extrabold flex items-center gap-2"><MessageCirclePlus size={18} className="text-primary" /> How it works</h3>
            <ul className="mt-4 flex flex-col gap-4 text-sm">
              {[
                [Lock, "Private", "Unlike public questions, only you and the clinic see this chat."],
                [Stethoscope, "Answered by vets", "Any vet on the clinic's team can reply."],
                [Building2, "Live replies", "Replies appear instantly in your Messages."],
              ].map(([Icon, t, d]) => {
                const I = Icon as typeof Lock;
                return (
                  <li key={t as string} className="flex gap-3">
                    <span className="w-9 h-9 shrink-0 rounded-xl bg-aqua-light flex items-center justify-center"><I size={17} className="text-primary-dark" /></span>
                    <span><b className="block">{t as string}</b><span className="text-muted">{d as string}</span></span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="rounded-3xl bg-[#FEF2F2] border border-[#FECACA] p-5 text-sm text-[#991B1B] flex gap-3">
            <AlertTriangle size={20} className="shrink-0" />
            <p><b>Emergency?</b> Don&apos;t wait for a reply. Call or visit your nearest clinic right away.</p>
          </div>
        </aside>
      </main>
    </>
  );
}

export default function NewConversationPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppNav />
      <RequireAuth roles={["OWNER"]}>
        <Suspense fallback={null}>
          <NewConversation />
        </Suspense>
      </RequireAuth>
    </div>
  );
}
