"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthShell from "@/components/auth/AuthShell";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useAuth } from "@/context/AuthContext";
import { homeFor } from "@/lib/roles";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/") ? next : homeFor(user.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Log in to your account" subtitle="Pet owners, clinic staff and admins all log in here.">
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        {error && <Alert>{error}</Alert>}
        <Input label="Email address" name="email" type="email" autoComplete="email" required placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Password" name="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <div className="flex justify-end -mt-2">
          <Link href="/forgot-password" className="text-sm font-semibold text-primary-dark hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" full loading={loading}>
          Log in
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-border" /> New to Happy Paws? <span className="h-px flex-1 bg-border" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Link href="/register" className="inline-flex items-center justify-center min-h-12 rounded-xl border-[1.5px] border-primary text-primary-dark font-bold hover:bg-aqua-light text-sm">
          Create owner account
        </Link>
        <Link href="/clinic-request" className="inline-flex items-center justify-center min-h-12 rounded-xl border-[1.5px] border-primary text-primary-dark font-bold hover:bg-aqua-light text-sm">
          Register a clinic
        </Link>
      </div>
    </AuthShell>
  );
}
