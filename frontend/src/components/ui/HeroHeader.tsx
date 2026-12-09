"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ChevronRight, PawPrint, type LucideIcon } from "lucide-react";

interface Stat {
  Icon: LucideIcon;
  value: number | string;
  label: string;
}

interface HeroHeaderProps {
  eyebrow?: { Icon: LucideIcon; text: string };
  title: string;
  description?: string;
  breadcrumbs?: { href: string; label: string }[];
  actions?: React.ReactNode;
  stats?: Stat[];
  children?: React.ReactNode;
  compact?: boolean;
}

export default function HeroHeader({ eyebrow, title, description, breadcrumbs, actions, stats, children, compact }: HeroHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-primary-dark">
      <div aria-hidden="true" className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(#fff 1.5px, transparent 1.5px)", backgroundSize: "22px 22px" }} />
      <PawPrint aria-hidden="true" size={240} className="absolute -right-10 -bottom-16 text-primary rotate-[-18deg]" />
      <PawPrint aria-hidden="true" size={80} className="absolute right-[32%] -top-6 text-primary rotate-12" />

      <div className={`relative max-w-6xl mx-auto px-6 ${compact ? "pt-10 pb-12" : "pt-12 pb-16"}`}>
        {breadcrumbs && (
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm mb-4">
            {breadcrumbs.map((b) => (
              <span key={b.href} className="flex items-center gap-1.5">
                <Link href={b.href} className="font-semibold text-aqua-light hover:text-white">{b.label}</Link>
                <ChevronRight size={14} className="text-aqua-light/60" />
              </span>
            ))}
            <span className="text-white/70 truncate max-w-[260px]">{title}</span>
          </nav>
        )}

        <div className="flex flex-wrap items-end justify-between gap-6">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-2xl min-w-0">
            {eyebrow && (
              <span className="inline-flex items-center gap-2 text-[13px] font-bold text-aqua-light bg-white/10 border border-white/15 rounded-full px-3.5 py-1.5 mb-4">
                <eyebrow.Icon size={15} /> {eyebrow.text}
              </span>
            )}
            <h1 className="text-[30px] md:text-[40px] font-extrabold tracking-tight text-white leading-[1.1]">{title}</h1>
            {description && <p className="mt-3 text-[17px] text-aqua-light/90 leading-relaxed">{description}</p>}
          </motion.div>
          {actions && (
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.08 }} className="flex flex-wrap gap-3">
              {actions}
            </motion.div>
          )}
        </div>

        {children && <div className="mt-8">{children}</div>}

        {stats && stats.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            {stats.map(({ Icon, value, label }) => (
              <div key={label} className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center"><Icon size={18} className="text-aqua-light" /></span>
                <span className="text-white"><b className="text-lg">{value}</b> <span className="text-aqua-light/90 text-sm">{label}</span></span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function HeroButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="h-12 inline-flex items-center justify-center gap-2 px-6 rounded-2xl bg-secondary hover:bg-[#1A9C94] text-white font-bold shadow-[0_10px_30px_rgba(0,0,0,0.18)] transition-colors">
      {children}
    </Link>
  );
}
