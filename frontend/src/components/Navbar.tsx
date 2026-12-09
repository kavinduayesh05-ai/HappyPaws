"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Logo from "./Logo";
import { useAuth } from "@/context/AuthContext";
import { homeFor } from "@/lib/roles";

const links = [
  { href: "/#journey", label: "Pet journey" },
  { href: "/#how", label: "How it works" },
  { href: "/questions", label: "Questions" },
  { href: "/clinic-request", label: "For clinics" },
];

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`sticky top-0 z-30 transition-all duration-300 border-b ${
        scrolled ? "bg-white/75 backdrop-blur-xl border-border shadow-[0_8px_30px_rgba(20,37,54,0.08)]" : "bg-surface border-transparent"
      }`}
    >
      <nav className={`max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4 transition-all duration-300 ${scrolled ? "py-2.5" : "py-4"}`}>
        <Logo />

        <div className="hidden md:flex gap-7 text-[15px] font-semibold">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="group relative text-primary-dark hover:text-heading py-1">
              {l.label}
              <span className="absolute left-0 -bottom-0.5 h-0.5 w-full bg-secondary rounded-full scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 min-h-11">
          {loading ? null : user ? (
            <>
              <Link href={homeFor(user.role)} className="rounded-xl bg-primary-dark hover:bg-primary text-white font-bold px-4 py-2.5 text-[15px] transition-colors">
                My dashboard
              </Link>
              <button onClick={logout} className="font-bold text-[15px] text-primary-dark px-3 py-2.5">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="font-bold text-[15px] text-primary-dark px-3 py-2.5">
                Log in
              </Link>
              <Link href="/register" className="rounded-xl bg-primary-dark hover:bg-primary text-white font-bold px-4 py-2.5 text-[15px] transition-colors">
                Sign up free
              </Link>
            </>
          )}
        </div>
      </nav>
    </motion.header>
  );
}
