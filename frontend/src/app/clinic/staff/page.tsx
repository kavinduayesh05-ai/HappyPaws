"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, HeartPulse, Mail, ShieldCheck, Stethoscope, UserMinus, UserPlus, UserRound, Users } from "lucide-react";
import AppNav from "@/components/AppNav";
import RequireAuth from "@/components/RequireAuth";
import HeroHeader from "@/components/ui/HeroHeader";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import TitleTag from "@/components/ui/TitleTag";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api, ApiError } from "@/lib/api";
import type { Account, StaffTitle } from "@/lib/types";

const titleOptions: { id: StaffTitle; label: string; hint: string; Icon: typeof Stethoscope }[] = [
  { id: "VETERINARY_SURGEON", label: "Veterinary surgeon", hint: "Qualified vet who diagnoses and treats", Icon: Stethoscope },
  { id: "VET_NURSE", label: "Vet nurse", hint: "Supports care and gives general advice", Icon: HeartPulse },
  { id: "ASSISTANT", label: "Clinic assistant", hint: "Front desk, bookings and follow-ups", Icon: UserRound },
];

const blank = { fullName: "", email: "", phone: "" };

function StaffManager() {
  const { user } = useAuth();
  const toast = useToast();
  const [team, setTeam] = useState<Account[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [title, setTitle] = useState<StaffTitle>("VETERINARY_SURGEON");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toRemove, setToRemove] = useState<Account | null>(null);
  const [removing, setRemoving] = useState(false);

  const load = () =>
    api<Account[]>("/api/clinic/staff")
      .then(setTeam)
      .catch((e) => toast("error", e.message))
      .finally(() => setLoaded(true));

  useEffect(() => {
    load();
  }, []);

  const openInvite = () => {
    setForm(blank);
    setTitle("VETERINARY_SURGEON");
    setErrors({});
    setFormError("");
    setOpen(true);
  };

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setFormError("");
    try {
      await api("/api/clinic/staff", { method: "POST", json: { ...form, phone: form.phone || null, title } });
      toast("success", `Invite sent to ${form.email}`);
      setOpen(false);
      load();
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      setFormError(err instanceof Error ? err.message : "Couldn't send invite");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!toRemove) return;
    setRemoving(true);
    try {
      await api(`/api/clinic/staff/${toRemove.id}`, { method: "DELETE" });
      toast("success", `${toRemove.fullName} can no longer sign in`);
      load();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Couldn't remove staff member");
    } finally {
      setRemoving(false);
      setToRemove(null);
    }
  };

  const active = team.filter((m) => m.enabled);
  const surgeons = active.filter((m) => m.staffTitle === "VETERINARY_SURGEON");
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <HeroHeader
        compact
        eyebrow={{ Icon: Users, text: user?.clinicName ?? "Your clinic" }}
        title="Clinic team"
        description="Invite the vets, nurses and assistants who work at your clinic. Their job title is shown next to every answer they post."
        breadcrumbs={[{ href: "/clinic", label: "Dashboard" }]}
        actions={
          <button onClick={openInvite} className="h-12 inline-flex items-center gap-2 px-6 rounded-2xl bg-secondary hover:bg-[#1A9C94] text-white font-bold shadow-[0_10px_30px_rgba(0,0,0,0.18)] transition-colors">
            <UserPlus size={19} /> Invite a team member
          </button>
        }
        stats={loaded ? [
          { Icon: Users, value: active.length, label: "active members" },
          { Icon: Stethoscope, value: surgeons.length, label: surgeons.length === 1 ? "veterinary surgeon" : "veterinary surgeons" },
        ] : undefined}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 flex flex-col gap-6">
        <div className="bg-surface border border-border rounded-3xl overflow-hidden">
          <div className="hidden md:grid grid-cols-[1.6fr_1.4fr_1.1fr_0.8fr_120px] gap-4 px-6 py-3 bg-background border-b border-border text-xs font-bold uppercase tracking-wider text-muted">
            <span>Member</span><span>Email</span><span>Job title</span><span>Status</span><span className="text-right">Actions</span>
          </div>

          {!loaded ? (
            <div className="p-6 flex flex-col gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : (
            <ul className="divide-y divide-border">
              {team.map((m, i) => (
                <motion.li
                  key={m.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`grid md:grid-cols-[1.6fr_1.4fr_1.1fr_0.8fr_120px] gap-x-4 gap-y-2 items-center px-6 py-4 ${!m.enabled ? "opacity-60" : ""}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={m.fullName} size={40} dark={m.role === "CLINIC_ADMIN"} />
                    <div className="min-w-0">
                      <div className="font-bold truncate">{m.fullName}{m.id === user?.id && <span className="text-muted font-medium"> (you)</span>}</div>
                      {m.phone && <div className="text-xs text-muted">{m.phone}</div>}
                    </div>
                  </div>
                  <span className="text-sm text-muted truncate flex items-center gap-1.5"><Mail size={14} className="shrink-0" /> {m.email}</span>
                  <span>
                    {m.role === "CLINIC_ADMIN" ? (
                      <Badge tone="teal"><ShieldCheck size={12} /> Clinic admin</Badge>
                    ) : m.staffTitle ? (
                      <TitleTag title={m.staffTitle} />
                    ) : (
                      <Badge tone="neutral">Clinic staff</Badge>
                    )}
                  </span>
                  <span>
                    <Badge tone={m.enabled ? "success" : "danger"}>{m.enabled ? "Active" : "Removed"}</Badge>
                  </span>
                  <span className="md:text-right">
                    {m.role === "CLINIC_STAFF" && m.enabled && (
                      <Button variant="danger" size="sm" onClick={() => setToRemove(m)}>
                        <UserMinus size={15} /> Remove
                      </Button>
                    )}
                  </span>
                </motion.li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-start gap-3 bg-aqua-light/60 border border-[#B9D9D6] rounded-2xl px-5 py-4 text-sm text-primary-dark">
          <ShieldCheck size={18} className="shrink-0 mt-0.5" />
          <p>
            Only invite people who work at your clinic. As clinic admin, you&apos;re responsible for giving each person the right job title, because pet owners see it next to their answers.
            New members get an email with a link to set their own password. Removed members keep their past answers, but can&apos;t sign in.
          </p>
        </div>
      </main>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={invite}
        size="lg"
        icon={UserPlus}
        title="Invite a team member"
        description={`They'll join ${user?.clinicName ?? "your clinic"} and can answer questions and reply to chats.`}
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}><Mail size={17} /> Send invite</Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          {formError && <Alert>{formError}</Alert>}

          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-bold mb-2">Job title</legend>
            <div className="grid sm:grid-cols-3 gap-2.5">
              {titleOptions.map((o) => {
                const on = title === o.id;
                return (
                  <motion.button
                    type="button"
                    key={o.id}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setTitle(o.id)}
                    aria-pressed={on}
                    className={`relative text-left rounded-2xl border-2 p-3.5 flex flex-col gap-2 transition-colors ${on ? "border-primary bg-blue-light" : "border-border hover:border-secondary"}`}
                  >
                    <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${on ? "bg-primary-dark text-white" : "bg-aqua-light text-primary-dark"}`}>
                      <o.Icon size={18} />
                    </span>
                    <span className="font-bold text-sm">{o.label}</span>
                    <span className="text-xs text-muted leading-snug">{o.hint}</span>
                    {on && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center">
                        <Check size={12} strokeWidth={3} />
                      </motion.span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </fieldset>

          <Input label="Full name" name="fullName" required placeholder={title === "VETERINARY_SURGEON" ? "Dr. Dilshan Silva" : "Nadeesha Perera"} value={form.fullName} onChange={set("fullName")} error={errors.fullName} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Email address" name="email" type="email" required placeholder="name@yourclinic.lk" value={form.email} onChange={set("email")} error={errors.email} />
            <Input label="Phone (optional)" name="phone" type="tel" placeholder="077 987 6543" value={form.phone} onChange={set("phone")} error={errors.phone} />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!toRemove}
        onClose={() => setToRemove(null)}
        onConfirm={remove}
        loading={removing}
        title={`Remove ${toRemove?.fullName ?? "member"}?`}
        message="They won't be able to sign in any more. Their past answers stay visible to pet owners."
        confirmText="Remove member"
      />
    </>
  );
}

export default function ClinicStaffPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppNav />
      <RequireAuth roles={["CLINIC_ADMIN"]}>
        <StaffManager />
      </RequireAuth>
      <footer className="border-t border-border bg-surface mt-auto">
        <div className="max-w-6xl mx-auto px-6 py-5 text-sm text-muted">© 2026 Happy Paws · Clinic portal</div>
      </footer>
    </div>
  );
}
