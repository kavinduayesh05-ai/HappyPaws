"use client";

import Link from "next/link";
import { useState } from "react";
import AuthShell from "@/components/auth/AuthShell";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { api } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api("/api/auth/forgot-password", { method: "POST", json: { email } });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Forgot your password?" subtitle="Enter your email and we'll send you a link to reset it.">
      {sent ? (
        <Alert type="success">If {email} is registered, a reset link is on its way. It works for 30 minutes.</Alert>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          {error && <Alert>{error}</Alert>}
          <Input label="Email address" name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" full loading={loading}>
            Send reset link
          </Button>
        </form>
      )}
      <Link href="/login" className="text-sm font-bold text-primary-dark hover:underline text-center">
        Back to log in
      </Link>
    </AuthShell>
  );
}
