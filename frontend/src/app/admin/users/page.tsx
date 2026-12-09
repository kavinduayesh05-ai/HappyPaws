"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Mail, Search, ShieldCheck, Trash2, UserPlus, Users } from "lucide-react";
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
import { timeAgo } from "@/lib/format";
import type { Account, Role } from "@/lib/types";

const roleFilters: { id: Role | "ALL"; label: string }[] = [
  { id: "ALL", label: "Everyone" },
  { id: "OWNER", label: "Pet owners" },
  { id: "CLINIC_ADMIN", label: "Clinic admins" },
  { id: "CLINIC_STAFF", label: "Vets" },
  { id: "SYSTEM_STAFF", label: "System staff" },
  { id: "ADMIN", label: "Admins" },
];

const roleTone: Record<Role, "teal" | "neutral" | "info" | "pending"> = {
  ADMIN: "teal", SYSTEM_STAFF: "info", CLINIC_ADMIN: "pending", CLINIC_STAFF: "pending", OWNER: "neutral",
};

function Switch({ on, onChange, disabled, label }: { on: boolean; onChange: () => void; disabled?: boolean; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={`relative w-11 h-6 rounded-full transition-colors disabled:opacity-40 ${on ? "bg-primary" : "bg-[#CBD5E1]"}`}
    >
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow ${on ? "right-0.5" : "left-0.5"}`} />
    </button>
  );
}

function UsersManager() {
  const { user } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState<Account[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [role, setRole] = useState<Role | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState<Account | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api<Account[]>("/api/admin/users")
      .then(setUsers)
      .catch((e) => toast("error", e.message))
      .finally(() => setLoaded(true));
  }, [toast]);

  useEffect(load, [load]);

  const list = useMemo(() => {
    const s = search.trim().toLowerCase();
    return users
      .filter((u) => role === "ALL" || u.role === role)
      .filter((u) => !s || [u.fullName, u.email, u.clinicName ?? ""].some((v) => v.toLowerCase().includes(s)))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [users, role, search]);

  const toggle = async (u: Account) => {
    try {
      await api(`/api/admin/users/${u.id}`, { method: "PUT", json: { fullName: u.fullName, phone: u.phone, enabled: !u.enabled } });
      toast("success", `${u.fullName} ${u.enabled ? "disabled" : "enabled"}`);
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, enabled: !x.enabled } : x)));
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Couldn't update user");
    }
  };

  const remove = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api(`/api/admin/users/${toDelete.id}`, { method: "DELETE" });
      toast("success", `${toDelete.fullName} deleted`);
      load();
    } catch (e) {
      toast("error", e instanceof ApiError && e.status === 409 ? `${toDelete.fullName} has questions or answers, so disable the account instead.` : "Couldn't delete user");
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const addStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setFormError("");
    try {
      await api("/api/admin/system-staff", { method: "POST", json: { ...form, phone: form.phone || null } });
      toast("success", `Invite sent to ${form.email}`);
      setOpen(false);
      setForm({ fullName: "", email: "", phone: "" });
      load();
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      setFormError(err instanceof Error ? err.message : "Couldn't add staff");
    } finally {
      setSaving(false);
    }
  };

  const countOf = (r: Role) => users.filter((u) => u.role === r).length;

  return (
    <>
      <HeroHeader
        compact
        eyebrow={{ Icon: ShieldCheck, text: "System admin" }}
        title="Users"
        description="Everyone on Happy Paws. Disable accounts to block sign-in without losing their history."
        breadcrumbs={[{ href: "/admin", label: "Admin" }]}
        actions={
          <button onClick={() => setOpen(true)} className="h-12 inline-flex items-center gap-2 px-6 rounded-2xl bg-secondary hover:bg-[#1A9C94] text-white font-bold shadow-[0_10px_30px_rgba(0,0,0,0.18)] transition-colors">
            <UserPlus size={19} /> Add system staff
          </button>
        }
        stats={loaded ? [
          { Icon: Users, value: users.length, label: "total users" },
          { Icon: Users, value: countOf("OWNER"), label: "pet owners" },
          { Icon: Users, value: countOf("CLINIC_ADMIN") + countOf("CLINIC_STAFF"), label: "clinic members" },
        ] : undefined}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">
        <div className="bg-surface border border-border rounded-3xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-border">
            <div className="flex gap-1.5 overflow-x-auto">
              {roleFilters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setRole(f.id)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-sm font-bold border transition-colors ${role === f.id ? "bg-primary-dark text-white border-primary-dark" : "border-border text-muted hover:text-heading"}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-72">
              <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email or clinic…"
                aria-label="Search users"
                className="w-full h-10 rounded-xl border border-border bg-surface pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-aqua-light"
              />
            </div>
          </div>

          <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_90px_60px] gap-4 px-6 py-3 bg-background border-b border-border text-xs font-bold uppercase tracking-wider text-muted">
            <span>User</span><span>Role</span><span>Joined</span><span>Active</span><span />
          </div>

          {!loaded ? (
            <div className="p-6 flex flex-col gap-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : list.length === 0 ? (
            <p className="px-6 py-14 text-center text-muted">No users match.</p>
          ) : (
            <ul className="divide-y divide-border">
              {list.map((u, i) => {
                const self = u.id === user?.id;
                return (
                  <motion.li
                    key={u.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i, 12) * 0.03 }}
                    className={`grid md:grid-cols-[2fr_1fr_1fr_90px_60px] gap-x-4 gap-y-2 items-center px-6 py-4 ${!u.enabled ? "bg-[#FAFAFA]" : ""}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={u.fullName} size={40} dark={u.role === "ADMIN"} />
                      <div className="min-w-0">
                        <div className={`font-bold truncate ${!u.enabled ? "text-muted" : ""}`}>{u.fullName}{self && <span className="text-muted font-medium"> (you)</span>}</div>
                        <div className="text-xs text-muted truncate flex items-center gap-1"><Mail size={12} /> {u.email}</div>
                      </div>
                    </div>
                    <div className="flex flex-col items-start gap-1">
                      <Badge tone={roleTone[u.role]}>{roleLabel[u.role]}</Badge>
                      {u.clinicName && <span className="text-xs text-muted truncate max-w-full">{u.clinicName}</span>}
                    </div>
                    <span className="text-sm text-muted">{timeAgo(u.createdAt)}</span>
                    <Switch on={u.enabled} disabled={self} onChange={() => toggle(u)} label={`${u.enabled ? "Disable" : "Enable"} ${u.fullName}`} />
                    <span className="md:text-right">
                      {!self && u.role !== "ADMIN" && (
                        <button onClick={() => setToDelete(u)} aria-label={`Delete ${u.fullName}`} className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-muted hover:text-danger hover:bg-[#FEF2F2]">
                          <Trash2 size={16} />
                        </button>
                      )}
                    </span>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </div>
      </main>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={addStaff}
        icon={UserPlus}
        title="Add system staff"
        description="Staff can review clinic requests and moderate posts, but can't delete users."
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}><Mail size={17} /> Send invite</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          {formError && <Alert>{formError}</Alert>}
          <Input label="Full name" name="fullName" required autoFocus value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} error={errors.fullName} />
          <Input label="Email address" name="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
          <Input label="Phone (optional)" name="phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} />
        </div>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={remove}
        loading={deleting}
        title={`Delete ${toDelete?.fullName ?? "user"}?`}
        message="This permanently deletes the account. Users who have posted questions or answers can't be deleted, so disable them instead."
        confirmText="Delete user"
      />
    </>
  );
}

export default function AdminUsersPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppNav />
      <RequireAuth roles={["ADMIN"]}>
        <UsersManager />
      </RequireAuth>
      <footer className="border-t border-border bg-surface mt-auto">
        <div className="max-w-6xl mx-auto px-6 py-5 text-sm text-muted">© 2026 Happy Paws · Admin console</div>
      </footer>
    </div>
  );
}
