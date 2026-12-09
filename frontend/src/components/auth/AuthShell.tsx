"use client";

import { motion } from "motion/react";
import { Check, PawPrint } from "lucide-react";
import Logo from "@/components/Logo";

const points = ["Answers from verified clinics only", "Private chat with your vet", "Email alerts when a clinic replies"];

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[minmax(0,560px)_1fr] bg-background">
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-primary-dark px-16 py-14">
        <motion.div
          aria-hidden="true"
          className="absolute -right-24 -bottom-24 text-primary"
          animate={{ rotate: [-20, -6, -20] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        >
          <PawPrint size={340} />
        </motion.div>
        <motion.div
          aria-hidden="true"
          className="absolute left-[60%] top-28 text-primary"
          animate={{ y: [0, -14, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <PawPrint size={64} />
        </motion.div>

        <div className="relative">
          <Logo light />
        </div>

        <div className="relative flex flex-col gap-6">
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-4xl font-extrabold text-white leading-tight max-w-[420px]"
          >
            Caring for your pet starts with the right answers.
          </motion.h2>
          <ul className="flex flex-col gap-4">
            {points.map((p, i) => (
              <motion.li
                key={p}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.15 }}
                className="flex items-center gap-3 text-aqua-light"
              >
                <span className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center">
                  <Check size={16} className="text-white" />
                </span>
                {p}
              </motion.li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-aqua-light/80">© 2026 Happy Paws</p>
      </aside>

      <main className="flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[440px] flex flex-col gap-6"
        >
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-extrabold">{title}</h1>
            <p className="text-muted">{subtitle}</p>
          </div>
          {children}
        </motion.div>
      </main>
    </div>
  );
}
