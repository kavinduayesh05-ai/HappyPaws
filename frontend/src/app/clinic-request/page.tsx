"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { MailCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { api, ApiError } from "@/lib/api";

const empty = {
  clinicName: "", registrationNumber: "", address: "", district: "", phone: "", servicesOffered: "",
  adminFullName: "", adminEmail: "", adminPassword: "", confirm: "",
};

const steps = [
  ["Send this request", "Takes about 3 minutes"],
  ["Admin review", "Usually within 1–2 working days"],
  ["Approval email", "We email you a login link"],
  ["Add your vets", "Invite staff to answer questions"],
];

export default function ClinicRequestPage() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setErrors({});
    if (form.adminPassword !== form.confirm) {
      setErrors({ confirm: "Passwords don't match" });
      return;
    }
    setLoading(true);
    try {
      const { confirm, ...payload } = form;
      void confirm;
      await api("/api/auth/clinic-request", { method: "POST", json: payload });
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-14 grid lg:grid-cols-[340px_1fr] gap-12">
        <aside className="flex flex-col gap-6">
          <span className="self-start bg-aqua-light text-primary-dark text-[13px] font-bold px-3 py-1 rounded-full">For veterinary clinics</span>
          <h1 className="text-4xl font-extrabold leading-tight">Register your clinic</h1>
          <p className="text-muted leading-relaxed">
            To keep advice trustworthy, every clinic is reviewed by our admin team before it can answer pet owners.
          </p>
          <ol className="bg-surface border border-border rounded-2xl px-5 py-2">
            {steps.map(([t, d], i) => (
              <li key={t} className={`flex items-center gap-3.5 py-3.5 ${i ? "border-t border-border" : ""}`}>
                <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${i === 0 || done ? "bg-primary-dark text-white" : "bg-aqua-light text-primary-dark"}`}>
                  {i + 1}
                </span>
                <span>
                  <span className="block text-sm font-semibold">{t}</span>
                  <span className="block text-xs text-muted">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </aside>

        {done ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface border border-border rounded-3xl p-10 flex flex-col items-center text-center gap-4 self-start"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.2 }}
              className="w-20 h-20 rounded-full bg-aqua-light flex items-center justify-center"
            >
              <MailCheck size={40} className="text-primary-dark" />
            </motion.span>
            <h2 className="text-2xl font-extrabold">Request sent!</h2>
            <p className="text-muted max-w-md">
              We&apos;ve emailed <b className="text-heading">{form.adminEmail}</b> to confirm. You&apos;ll get another email as soon as
              our admin team approves your clinic. You can log in after that.
            </p>
            <Link href="/" className="mt-2 font-bold text-primary-dark hover:underline">
              Back to home
            </Link>
          </motion.div>
        ) : (
          <form onSubmit={onSubmit} className="bg-surface border border-border rounded-3xl p-7 md:p-10 flex flex-col gap-8">
            {error && <Alert>{error}</Alert>}

            <fieldset className="flex flex-col gap-5">
              <legend className="mb-5">
                <span className="block text-xl font-bold">Clinic details</span>
                <span className="block text-sm text-muted">Shown on your public clinic profile.</span>
              </legend>
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="Clinic name" name="clinicName" required placeholder="Happy Paws Animal Clinic" value={form.clinicName} onChange={set("clinicName")} error={errors.clinicName} />
                <Input label="Registration number" name="registrationNumber" required placeholder="VC/WP/2024/1182" value={form.registrationNumber} onChange={set("registrationNumber")} error={errors.registrationNumber} />
              </div>
              <Input label="Address" name="address" required placeholder="No. 45, Galle Road, Colombo 03" value={form.address} onChange={set("address")} error={errors.address} />
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="District" name="district" required placeholder="Colombo" value={form.district} onChange={set("district")} error={errors.district} />
                <Input label="Phone number" name="phone" type="tel" required placeholder="077 123 4567" value={form.phone} onChange={set("phone")} error={errors.phone} />
              </div>
              <Textarea label="Services offered" name="servicesOffered" placeholder="Vaccinations, surgery, grooming, 24-hour emergency care…" value={form.servicesOffered} onChange={set("servicesOffered")} error={errors.servicesOffered} />
            </fieldset>

            <fieldset className="flex flex-col gap-5">
              <legend className="mb-5">
                <span className="block text-xl font-bold">Clinic admin account</span>
                <span className="block text-sm text-muted">The person who will manage this clinic and add staff.</span>
              </legend>
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="Full name" name="adminFullName" required placeholder="Dr. Nimal Perera" value={form.adminFullName} onChange={set("adminFullName")} error={errors.adminFullName} />
                <Input label="Email address" name="adminEmail" type="email" required placeholder="nimal@yourclinic.lk" value={form.adminEmail} onChange={set("adminEmail")} error={errors.adminEmail} />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="Password" name="adminPassword" type="password" required autoComplete="new-password" hint="At least 8 characters" value={form.adminPassword} onChange={set("adminPassword")} error={errors.adminPassword} />
                <Input label="Confirm password" name="confirm" type="password" required autoComplete="new-password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} />
              </div>
            </fieldset>

            <div className="flex flex-wrap justify-end gap-3">
              <Link href="/" className="inline-flex items-center min-h-12 px-6 rounded-xl font-bold text-primary-dark hover:bg-aqua-light">
                Cancel
              </Link>
              <Button type="submit" loading={loading}>
                Send registration request
              </Button>
            </div>
          </form>
        )}
      </main>
      <Footer />
    </>
  );
}
