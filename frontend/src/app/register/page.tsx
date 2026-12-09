"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthShell from "@/components/auth/AuthShell";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setErrors({});
    if (form.password !== form.confirm) {
      setErrors({ confirm: "Passwords don't match" });
      return;
    }
    setLoading(true);
    try {
      await register({ fullName: form.fullName, email: form.email, phone: form.phone || undefined, password: form.password });
      router.push("/questions");
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      setError(err instanceof Error ? err.message : "Registration failed");
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Free for pet owners. Ask verified clinics anything about your pet.">
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        {error && <Alert>{error}</Alert>}
        <Input label="Full name" name="fullName" required autoComplete="name" placeholder="Kasun Perera" value={form.fullName} onChange={set("fullName")} error={errors.fullName} />
        <Input label="Email address" name="email" type="email" required autoComplete="email" placeholder="name@example.com" value={form.email} onChange={set("email")} error={errors.email} />
        <Input label="Phone (optional)" name="phone" type="tel" autoComplete="tel" placeholder="077 123 4567" value={form.phone} onChange={set("phone")} error={errors.phone} />
        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Password" name="password" type="password" required autoComplete="new-password" hint="At least 8 characters" value={form.password} onChange={set("password")} error={errors.password} />
          <Input label="Confirm password" name="confirm" type="password" required autoComplete="new-password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} />
        </div>
        <Button type="submit" full loading={loading}>
          Create account
        </Button>
      </form>
      <p className="text-sm text-center text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-primary-dark hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
