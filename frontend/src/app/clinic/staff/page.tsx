"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Mail, ShieldCheck, Stethoscope, UserMinus, UserPlus, Users } from "lucide-react";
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
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api, ApiError } from "@/lib/api";
import { roleLabel } from "@/lib/roles";
import type { Account } from "@/lib/types";

const blank = { fullName: "", email: "", phone: "" };

function StaffManager() {
  const { user } = useAuth();
  const toast = useToast();
  const [team, setTeam] = useState<Account[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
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

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setFormError("");
    try {
      await api("/api/clinic/staff", { method: "POST", json: { ...form, phone: form.phone || null } });
      toast("success", `Invite sent to ${form.email}`);
      setOpen(false);
      setForm(blank);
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
  const vets = active.filter((m) => m.role === "CLINIC_STAFF");
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <HeroHeader
        compact
        eyebrow={{ Icon: Users, text: user?.clinicName ?? "Your clinic" }}
        title="Clinic staff"
        description="Invite vets and nurses to answer questions and chat with pet owners on behalf of your clinic."
        breadcrumbs={[{ href: "/clinic", label: "Dashboard" }]}
        actions={
          <button onClick={() => setOpen(true)} className="h-12 inline-flex items-center gap-2 px-6 rounded-2xl bg-secondary hover:bg-[#1A9C94] text-white font-bold shadow-[0_10px_30px_rgba(0,0,0,0.18)] transition-colors">
            <UserPlus size={19} /> Invite a vet
          </button>
        }
        stats={loaded ? [
          { Icon: Users, value: active.length, label: "active members" },
          { Icon: Stethoscope, value: vets.length, label: vets.length === 1 ? "vet" : "vets" },
        ] : undefined}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 flex flex-col gap-6">
        <div className="bg-surface border border-border rounded-3xl overflow-hidden">
          <div className="hidden md:grid grid-cols-[1.6fr_1.4fr_1fr_1fr_120px] gap-4 px-6 py-3 bg-background border-b border-border text-xs font-bold uppercase tracking-wider text-muted">
            <span>Member</span><span>Email</span><span>Role</span><span>Status</span><span className="text-right">Actions</span>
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
                  className={`grid md:grid-cols-[1.6fr_1.4fr_1fr_1fr_120px] gap-x-4 gap-y-2 items-center px-6 py-4 ${!m.enabled ? "opacity-60" : ""}`}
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
                    <Badge tone={m.role === "CLINIC_ADMIN" ? "teal" : "neutral"}>
                      {m.role === "CLINIC_ADMIN" && <ShieldCheck size={12} />} {roleLabel[m.role]}
                    </Badge>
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
          <Mail size={18} className="shrink-0 mt-0.5" />
          <p>New members get an email with a link to set their own password. The link works for 48 hours. Removed members keep their past answers, but can&apos;t sign in.</p>
        </div>
      </main>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={invite}
        icon={UserPlus}
        title="Invite a vet"
        description={`They'll join ${user?.clinicName ?? "your clinic"} and can answer questions.`}
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}><Mail size={17} /> Send invite</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          {formError && <Alert>{formError}</Alert>}
          <Input label="Full name" name="fullName" required autoFocus placeholder="Dr. Dilshan Silva" value={form.fullName} onChange={set("fullName")} error={errors.fullName} />
          <Input label="Email address" name="email" type="email" required placeholder="dilshan@yourclinic.lk" value={form.email} onChange={set("email")} error={errors.email} />
          <Input label="Phone (optional)" name="phone" type="tel" placeholder="077 987 6543" value={form.phone} onChange={set("phone")} error={errors.phone} />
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
