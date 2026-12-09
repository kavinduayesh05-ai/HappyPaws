"use client";

import Link from "next/link";
import AppNav from "./AppNav";
import RequireAuth from "./RequireAuth";
import type { Role } from "@/lib/types";

interface AppShellProps {
  guard?: true | Role[];
  header?: React.ReactNode;
  children: React.ReactNode;
}

function AppFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="max-w-6xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <span>© 2026 Happy Paws · Verified veterinary advice in Sri Lanka</span>
        <span className="flex gap-5">
          <Link href="/" className="hover:text-heading">Home</Link>
          <Link href="/questions" className="hover:text-heading">Questions</Link>
          <Link href="/clinic-request" className="hover:text-heading">For clinics</Link>
        </span>
      </div>
    </footer>
  );
}

export default function AppShell({ guard, header, children }: AppShellProps) {
  const content = (
    <>
      {header}
      <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <AppNav />
      <div className="flex-1">
        {guard ? <RequireAuth roles={guard === true ? undefined : guard}>{content}</RequireAuth> : content}
      </div>
      <AppFooter />
    </div>
  );
}
