"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import Logo from "./Logo";
import Avatar from "./ui/Avatar";
import { useAuth } from "@/context/AuthContext";
import { roleLabel } from "@/lib/roles";
import type { Role } from "@/lib/types";

const linksByRole: Record<Role | "GUEST", { href: string; label: string }[]> = {
  GUEST: [
    { href: "/questions", label: "Questions" },
    { href: "/clinics", label: "Clinics" },
  ],
  OWNER: [
    { href: "/questions", label: "Questions" },
    { href: "/pets", label: "My pets" },
    { href: "/messages", label: "Messages" },
    { href: "/clinics", label: "Clinics" },
  ],
  CLINIC_ADMIN: [
    { href: "/clinic", label: "Dashboard" },
    { href: "/questions", label: "Questions" },
    { href: "/messages", label: "Messages" },
    { href: "/clinic/staff", label: "Staff" },
  ],
  CLINIC_STAFF: [
    { href: "/clinic", label: "Dashboard" },
    { href: "/questions", label: "Questions" },
    { href: "/messages", label: "Messages" },
  ],
  ADMIN: [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/moderation", label: "Moderation" },
    { href: "/admin/users", label: "Users" },
    { href: "/questions", label: "Questions" },
  ],
  SYSTEM_STAFF: [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/moderation", label: "Moderation" },
    { href: "/questions", label: "Questions" },
  ],
};

export default function AppNav() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const links = linksByRole[user?.role ?? "GUEST"];

  const isActive = (href: string) =>
    pathname === href || (href !== "/clinic" && href !== "/admin" && pathname.startsWith(href + "/"));

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between gap-6">
        <div className="flex items-center gap-10 min-w-0">
          <Logo />
          <nav className="hidden md:flex gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`px-3.5 py-2 rounded-lg text-[15px] font-semibold transition-colors ${
                  isActive(l.href) ? "bg-aqua-light text-primary-dark" : "text-muted hover:text-heading hover:bg-blue-light"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        {loading ? null : user ? (
          <div className="flex items-center gap-3">
            <Avatar name={user.fullName} />
            <div className="hidden sm:block leading-tight">
              <div className="text-sm font-bold">{user.fullName}</div>
              <div className="text-xs text-muted">{user.clinicName ?? roleLabel[user.role]}</div>
            </div>
            <button onClick={() => { logout(); window.location.replace("/"); }} aria-label="Log out" className="ml-1 w-10 h-10 rounded-lg flex items-center justify-center text-muted hover:text-danger hover:bg-[#FEE2E2]">
              <LogOut size={19} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login" className="font-bold text-[15px] text-primary-dark px-3 py-2.5">Log in</Link>
            <Link href="/register" className="rounded-xl bg-primary-dark hover:bg-primary text-white font-bold px-4 py-2.5 text-[15px]">Sign up</Link>
          </div>
        )}
      </div>

      <nav className="md:hidden flex gap-1 overflow-x-auto px-4 pb-2">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-sm font-semibold ${isActive(l.href) ? "bg-aqua-light text-primary-dark" : "text-muted"}`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
