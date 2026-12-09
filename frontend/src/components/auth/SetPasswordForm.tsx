"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { api, ApiError } from "@/lib/api";

export default function SetPasswordForm({ buttonText }: { buttonText: string }) {
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token"));
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setErrors({});
    if (password !== confirm) {
      setErrors({ confirm: "Passwords don't match" });
      return;
    }
    setLoading(true);
    try {
      await api("/api/auth/set-password", { method: "POST", json: { token, password } });
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="flex flex-col gap-4">
        <Alert type="success">Your password has been saved.</Alert>
        <Link href="/login" className="inline-flex items-center justify-center min-h-12 rounded-xl bg-primary-dark hover:bg-primary text-white font-bold">
          Go to log in
        </Link>
      </div>
    );
  }

  if (token === null) return null;
  if (!token) return <Alert>This link is missing its token. Please use the link from your email.</Alert>;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      {error && <Alert>{error}</Alert>}
      <Input label="New password" name="password" type="password" required autoComplete="new-password" hint="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
      <Input label="Confirm password" name="confirm" type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} />
      <Button type="submit" full loading={loading}>
        {buttonText}
      </Button>
    </form>
  );
}
