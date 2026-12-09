"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: { href: string; label: string }[];
  actions?: React.ReactNode;
}

export default function PageHeader({ title, description, breadcrumbs, actions }: PageHeaderProps) {
  return (
    <div className="relative overflow-hidden bg-surface border-b border-border">
      <div aria-hidden="true" className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-aqua-light/70 blur-3xl" />
      <div className="relative max-w-6xl mx-auto px-6 py-8 md:py-10 flex flex-wrap items-end justify-between gap-5">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="min-w-0">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm mb-3">
              {breadcrumbs.map((b, i) => (
                <span key={b.href} className="flex items-center gap-1.5">
                  {i > 0 && <ChevronRight size={14} className="text-muted" />}
                  <Link href={b.href} className="font-semibold text-primary-dark hover:underline">{b.label}</Link>
                </span>
              ))}
              <ChevronRight size={14} className="text-muted" />
              <span className="text-muted truncate max-w-[240px]">{title}</span>
            </nav>
          )}
          <h1 className="text-[28px] md:text-[34px] font-extrabold tracking-tight leading-tight">{title}</h1>
          {description && <p className="text-muted mt-1.5 max-w-2xl">{description}</p>}
        </motion.div>
        {actions && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.08 }} className="flex flex-wrap items-center gap-3">
            {actions}
          </motion.div>
        )}
      </div>
    </div>
  );
}
