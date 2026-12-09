"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Building2, LogIn, MapPin, MessageCircle, Phone, Search, ShieldCheck, Stethoscope, X } from "lucide-react";
import AppNav from "@/components/AppNav";
import Footer from "@/components/Footer";
import HeroHeader from "@/components/ui/HeroHeader";
import Avatar from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import type { PublicClinic } from "@/lib/types";

const services = (s: string | null) =>
  (s ?? "").split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);

function ClinicCard({ c, i, role }: { c: PublicClinic; i: number; role: string | null }) {
  const tags = services(c.servicesOffered);
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: Math.min(i, 9) * 0.04 }}
      whileHover={{ y: -4 }}
      className="group bg-surface border border-border rounded-3xl overflow-hidden flex flex-col hover:shadow-[0_20px_50px_rgba(20,37,54,0.12)] hover:border-secondary/60 transition-[box-shadow,border-color]"
    >
      <div className="relative h-20 bg-gradient-to-br from-primary-dark via-primary to-secondary">
        <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:14px_14px]" />
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 text-[11px] font-bold text-white bg-white/15 backdrop-blur rounded-full px-2.5 py-1">
          <ShieldCheck size={13} /> Verified
        </span>
        <div className="absolute -bottom-7 left-5 rounded-2xl ring-4 ring-surface">
          <Avatar name={c.name} size={56} dark />
        </div>
      </div>

      <div className="px-5 pt-10 pb-5 flex flex-col gap-3 flex-1">
        <div>
          <h2 className="text-lg font-extrabold leading-snug group-hover:text-primary-dark transition-colors">{c.name}</h2>
          <p className="text-sm text-muted flex items-start gap-1.5 mt-1">
            <MapPin size={15} className="shrink-0 mt-0.5 text-primary" />
            <span>{c.address}, <b className="text-heading font-semibold">{c.district}</b></span>
          </p>
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.slice(0, 4).map((t) => (
              <span key={t} className="text-xs font-semibold bg-aqua-light text-primary-dark rounded-full px-2.5 py-1">{t}</span>
            ))}
            {tags.length > 4 && <span className="text-xs font-semibold bg-background border border-border text-muted rounded-full px-2.5 py-1">+{tags.length - 4} more</span>}
          </div>
        )}

        <div className="mt-auto pt-3 flex gap-2">
          <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-10 rounded-xl border border-border text-sm font-bold hover:border-primary hover:text-primary-dark transition-colors">
            <Phone size={15} /> {c.phone}
          </a>
          {role === "OWNER" ? (
            <Link href={`/messages/new?clinicId=${c.id}`} className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-10 rounded-xl bg-primary-dark hover:bg-primary text-white text-sm font-bold transition-colors">
              <MessageCircle size={15} /> Message clinic
            </Link>
          ) : !role ? (
            <Link href="/login" className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-10 rounded-xl bg-primary-dark hover:bg-primary text-white text-sm font-bold transition-colors">
              <LogIn size={15} /> Sign in to message
            </Link>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}

export default function ClinicsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [clinics, setClinics] = useState<PublicClinic[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState<string | null>(null);

  useEffect(() => {
    api<PublicClinic[] | { content: PublicClinic[] }>("/api/clinics")
      .then((r) => setClinics(Array.isArray(r) ? r : r.content ?? []))
      .catch((e) => toast("error", e.message))
      .finally(() => setLoaded(true));
  }, [toast]);

  const districts = useMemo(() => {
    const m = new Map<string, number>();
    clinics.forEach((c) => m.set(c.district, (m.get(c.district) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [clinics]);

  const list = useMemo(() => {
    const s = query.trim().toLowerCase();
    return clinics
      .filter((c) => !district || c.district === district)
      .filter((c) => !s || [c.name, c.district, c.address, c.servicesOffered ?? ""].some((v) => v.toLowerCase().includes(s)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [clinics, query, district]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppNav />
      <HeroHeader
        eyebrow={{ Icon: Stethoscope, text: "Clinic directory" }}
        title="Find a trusted vet clinic"
        description="Every clinic on Happy Paws is reviewed by our team before it can answer pet owners. Find one near you and get in touch."
        stats={loaded ? [
          { Icon: Building2, value: clinics.length, label: clinics.length === 1 ? "verified clinic" : "verified clinics" },
          { Icon: MapPin, value: districts.length, label: districts.length === 1 ? "district" : "districts" },
        ] : undefined}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 flex flex-col gap-6">
        <div className="bg-surface border border-border rounded-3xl p-4 sm:p-5 flex flex-col gap-4 shadow-[0_10px_30px_rgba(20,37,54,0.05)]">
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by clinic name, district or service (e.g. vaccination, surgery)…"
              aria-label="Search clinics"
              className="w-full h-12 rounded-2xl border border-border bg-background pl-11 pr-11 text-[15px] outline-none focus:border-primary focus:bg-surface focus:ring-4 focus:ring-aqua-light"
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:bg-border/50">
                <X size={16} />
              </button>
            )}
          </div>
          {districts.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[[null, clinics.length] as [string | null, number], ...districts].map(([d, n]) => {
                const on = district === d;
                return (
                  <button
                    key={d ?? "all"}
                    onClick={() => setDistrict(d)}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-bold border transition-colors ${on ? "bg-primary-dark border-primary-dark text-white" : "border-border text-muted hover:text-heading hover:border-secondary"}`}
                  >
                    {d ?? "All districts"}
                    <span className={`text-xs ${on ? "text-white/70" : "text-muted"}`}>{n}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {loaded && (
          <p className="text-sm text-muted">
            Showing <b className="text-heading">{list.length}</b> {list.length === 1 ? "clinic" : "clinics"}
            {district && <> in <b className="text-heading">{district}</b></>}
          </p>
        )}

        {!loaded ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-72 rounded-3xl" />)}</div>
        ) : list.length === 0 ? (
          <div className="bg-surface border border-border rounded-3xl py-16 px-6 flex flex-col items-center text-center gap-3">
            <span className="w-16 h-16 rounded-2xl bg-aqua-light flex items-center justify-center animate-float"><Building2 size={28} className="text-primary-dark" /></span>
            <p className="text-lg font-extrabold">{clinics.length ? "No clinics match" : "No clinics yet"}</p>
            <p className="text-sm text-muted max-w-sm">
              {clinics.length ? "Try a different search or district." : "Clinics appear here once our team approves them."}
            </p>
            {clinics.length > 0 && (
              <button onClick={() => { setQuery(""); setDistrict(null); }} className="mt-1 text-sm font-bold text-primary-dark hover:underline">Clear filters</button>
            )}
          </div>
        ) : (
          <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence mode="popLayout">
              {list.map((c, i) => <ClinicCard key={c.id} c={c} i={i} role={user?.role ?? null} />)}
            </AnimatePresence>
          </motion.div>
        )}

        {!user && loaded && (
          <div className="mt-4 rounded-3xl bg-primary-dark text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 relative overflow-hidden">
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:18px_18px]" />
            <div className="relative">
              <h3 className="text-xl font-extrabold">Run a vet clinic?</h3>
              <p className="text-white/75 text-sm mt-1">Join Happy Paws to answer pet owners and chat with them privately.</p>
            </div>
            <Link href="/clinic-request" className="relative inline-flex items-center min-h-11 px-5 rounded-xl bg-secondary hover:bg-[#1A9C94] font-bold transition-colors">
              Register your clinic
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
