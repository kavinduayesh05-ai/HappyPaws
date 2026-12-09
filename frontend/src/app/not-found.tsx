import Link from "next/link";
import { PawPrint } from "lucide-react";
import Logo from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="max-w-6xl w-full mx-auto px-6 py-5"><Logo /></header>
      <main className="flex-1 flex items-center justify-center px-6">
        <div className="text-center flex flex-col items-center gap-5 max-w-md">
          <div className="relative">
            <span className="text-[120px] font-extrabold leading-none text-aqua-light tracking-tighter">404</span>
            <PawPrint size={56} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-primary-dark" />
          </div>
          <h1 className="text-3xl font-extrabold">This page wandered off</h1>
          <p className="text-muted">We couldn&apos;t find the page you&apos;re looking for. It may have moved, or the link might be wrong.</p>
          <div className="flex flex-wrap justify-center gap-3 mt-2">
            <Link href="/" className="inline-flex items-center min-h-11 px-5 rounded-xl bg-primary-dark hover:bg-primary text-white font-bold">Go home</Link>
            <Link href="/questions" className="inline-flex items-center min-h-11 px-5 rounded-xl border border-border bg-surface font-bold hover:border-primary">Browse questions</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
