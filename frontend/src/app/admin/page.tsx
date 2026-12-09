"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Building2, CheckCircle2, ChevronRight, Clock, Mail, MapPin, NotebookPen, Pencil, Phone, Search, ShieldCheck, Trash2, XCircle } from "lucide-react";
import AppNav from "@/components/AppNav";
import RequireAuth from "@/components/RequireAuth";
import HeroHeader from "@/components/ui/HeroHeader";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Avatar from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import type { ClinicAdminView, ClinicStatus } from "@/lib/types";

type Tab = ClinicStatus | "ALL";

const statusBadge: Record<ClinicStatus, { tone: "pending" | "success" | "danger"; label: string }> = {
  PENDING: { tone: "pending", label: "Pending" },
  APPROVED: { tone: "success", label: "Approved" },
  REJECTED: { tone: "danger", label: "Rejected" },
};

function ClinicReview({ clinic, isAdmin, onClose, onChanged }: {
  clinic: ClinicAdminView | null; isAdmin: boolean; onClose: () => void; onChanged: () => void;
}) {
  const toast = useToast();
  const [note, setNote] = useState("");
  const [decision, setDecision] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [edit, setEdit] = useState({ name: "", address: "", district: "", phone: "", servicesOffered: "" });

  useEffect(() => {
    if (!clinic) return;
    setNote(clinic.staffNote ?? "");
    setDecision("");
    setEditing(false);
    setEdit({ name: clinic.name, address: clinic.address, district: clinic.district, phone: clinic.phone, servicesOffered: clinic.servicesOffered ?? "" });
  }, [clinic]);

  if (!clinic) return null;

  const act = async (key: string, fn: () => Promise<unknown>, msg: string, close = true) => {
    setBusy(key);
    try {
      await fn();
      toast("success", msg);
      onChanged();
      if (close) onClose();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(null);
    }
  };

  const pending = clinic.status === "PENDING";
  const st = statusBadge[clinic.status];

  return (
    <>
      <Modal
        open={!!clinic && !confirmDelete}
        onClose={onClose}
        size="lg"
        icon={Building2}
        title={clinic.name}
        description={`Request sent ${timeAgo(clinic.createdAt)} · ${clinic.registrationNumber}`}
        footer={
          editing ? (
            <>
              <Button variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
              <Button loading={busy === "save"} onClick={() => act("save", () => api(`/api/admin/clinics/${clinic.id}`, { method: "PUT", json: edit }), "Clinic details updated")}>Save changes</Button>
            </>
          ) : isAdmin && pending ? (
            <>
              <Button
                variant="danger"
                loading={busy === "reject"}
                onClick={() => {
                  if (!decision.trim()) return toast("error", "Write a reason before rejecting");
                  act("reject", () => api(`/api/admin/clinics/${clinic.id}/reject`, { method: "PUT", json: { note: decision } }), `${clinic.name} rejected. The clinic has been emailed.`);
                }}
              >
                <XCircle size={17} /> Reject
              </Button>
              <Button loading={busy === "approve"} onClick={() => act("approve", () => api(`/api/admin/clinics/${clinic.id}/approve`, { method: "PUT", json: { note: decision || null } }), `${clinic.name} approved. The clinic admin can now sign in.`)}>
                <CheckCircle2 size={17} /> Approve clinic
              </Button>
            </>
          ) : isAdmin && clinic.status === "APPROVED" ? (
            <>
              <Button variant="danger" onClick={() => setConfirmDelete(true)}><Trash2 size={16} /> Delete</Button>
              <Button variant="secondary" onClick={() => setEditing(true)}><Pencil size={16} /> Edit details</Button>
            </>
          ) : (
            <Button variant="ghost" onClick={onClose}>Close</Button>
          )
        }
      >
        {editing ? (
          <div className="flex flex-col gap-4">
            <Input label="Clinic name" name="name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
            <Input label="Address" name="address" value={edit.address} onChange={(e) => setEdit({ ...edit, address: e.target.value })} />
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="District" name="district" value={edit.district} onChange={(e) => setEdit({ ...edit, district: e.target.value })} />
              <Input label="Phone" name="phone" value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} />
            </div>
            <Textarea label="Services offered" name="servicesOffered" value={edit.servicesOffered} onChange={(e) => setEdit({ ...edit, servicesOffered: e.target.value })} />
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-2"><Badge tone={st.tone}>{st.label}</Badge>{clinic.reviewedAt && <span className="text-xs text-muted">Reviewed {timeAgo(clinic.reviewedAt)}</span>}</div>

            <div className="grid sm:grid-cols-2 gap-3">
              {[
                [MapPin, "Address", `${clinic.address}, ${clinic.district}`],
                [Phone, "Phone", clinic.phone],
                [ShieldCheck, "Clinic admin", clinic.adminName ?? "—"],
                [Mail, "Admin email", clinic.adminEmail ?? "—"],
              ].map(([Icon, k, v]) => {
                const I = Icon as typeof MapPin;
                return (
                  <div key={k as string} className="flex gap-3 rounded-2xl border border-border p-3.5">
                    <I size={18} className="text-primary shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-xs text-muted">{k as string}</div>
                      <div className="text-sm font-semibold break-words">{v as string}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {clinic.servicesOffered && (
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-muted mb-1.5">Services</div>
                <p className="text-sm leading-relaxed">{clinic.servicesOffered}</p>
              </div>
            )}

            {clinic.reviewNote && !pending && (
              <div className={`rounded-2xl px-4 py-3 text-sm ${clinic.status === "REJECTED" ? "bg-[#FEF2F2] text-[#991B1B]" : "bg-[#ECFDF5] text-[#065F46]"}`}>
                <b>{clinic.status === "REJECTED" ? "Rejection reason: " : "Admin note: "}</b>{clinic.reviewNote}
              </div>
            )}

            {pending && (
              <div className="rounded-2xl bg-blue-light p-4 flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm font-bold"><NotebookPen size={16} className="text-primary-dark" /> Staff review note</div>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder="e.g. Registration number checked with the VC registry. Recommend approval."
                  aria-label="Staff review note"
                  className="rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-aqua-light resize-y"
                />
                <Button size="sm" variant="secondary" className="self-end" loading={busy === "note"} onClick={() => act("note", () => api(`/api/staff/clinic-requests/${clinic.id}/review`, { method: "PUT", json: { note } }), "Review note saved", false)}>
                  Save note
                </Button>
              </div>
            )}

            {isAdmin && pending && (
              <Textarea
                label="Message to the clinic (required if rejecting)"
                name="decision"
                rows={3}
                placeholder="This is included in the approval or rejection email."
                value={decision}
                onChange={(e) => setDecision(e.target.value)}
              />
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => act("delete", () => api(`/api/admin/clinics/${clinic.id}`, { method: "DELETE" }), `${clinic.name} deleted`).then(() => setConfirmDelete(false))}
        loading={busy === "delete"}
        title={`Delete ${clinic.name}?`}
        message="This removes the clinic and its staff accounts. Clinics that have already answered questions can't be deleted."
        confirmText="Delete clinic"
      />
    </>
  );
}

function AdminDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user?.role === "ADMIN";
  const [clinics, setClinics] = useState<ClinicAdminView[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Tab>("PENDING");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<ClinicAdminView | null>(null);

  const load = useCallback(() => {
    api<ClinicAdminView[]>("/api/staff/clinic-requests")
      .then(setClinics)
      .catch((e) => toast("error", e.message))
      .finally(() => setLoaded(true));
  }, [toast]);

  useEffect(load, [load]);

  const count = (s: ClinicStatus) => clinics.filter((c) => c.status === s).length;

  const list = useMemo(() => {
    const s = search.trim().toLowerCase();
    return clinics
      .filter((c) => tab === "ALL" || c.status === tab)
      .filter((c) => !s || [c.name, c.district, c.registrationNumber, c.adminEmail ?? ""].some((v) => v.toLowerCase().includes(s)))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [clinics, tab, search]);

  const tabs: { id: Tab; label: string; n: number }[] = [
    { id: "PENDING", label: "Pending", n: count("PENDING") },
    { id: "APPROVED", label: "Approved", n: count("APPROVED") },
    { id: "REJECTED", label: "Rejected", n: count("REJECTED") },
    { id: "ALL", label: "All", n: clinics.length },
  ];

  return (
    <>
      <HeroHeader
        eyebrow={{ Icon: ShieldCheck, text: isAdmin ? "System admin" : "System staff" }}
        title="Clinic requests"
        description="Review new clinics before they can answer pet owners. Approved clinics are notified by email."
        stats={loaded ? [
          { Icon: Clock, value: count("PENDING"), label: "waiting for review" },
          { Icon: CheckCircle2, value: count("APPROVED"), label: "approved clinics" },
          { Icon: XCircle, value: count("REJECTED"), label: "rejected" },
        ] : undefined}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">
        <div className="bg-surface border border-border rounded-3xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-border">
            <div className="flex bg-background border border-border rounded-xl p-1 overflow-x-auto">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`shrink-0 flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-bold transition-colors ${tab === t.id ? "bg-surface shadow-sm text-heading" : "text-muted hover:text-heading"}`}
                >
                  {t.label}
                  <span className={`text-xs px-1.5 rounded-md ${tab === t.id ? "bg-aqua-light text-primary-dark" : "bg-border/60"}`}>{t.n}</span>
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-72">
              <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search clinics…"
                aria-label="Search clinics"
                className="w-full h-10 rounded-xl border border-border bg-surface pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-aqua-light"
              />
            </div>
          </div>

          <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_40px] gap-4 px-6 py-3 bg-background border-b border-border text-xs font-bold uppercase tracking-wider text-muted">
            <span>Clinic</span><span>District</span><span>Submitted</span><span>Status</span><span />
          </div>

          {!loaded ? (
            <div className="p-6 flex flex-col gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : list.length === 0 ? (
            <div className="px-6 py-14 flex flex-col items-center text-center gap-3">
              <span className="w-16 h-16 rounded-2xl bg-aqua-light flex items-center justify-center"><Building2 size={28} className="text-primary-dark" /></span>
              <p className="font-bold">{tab === "PENDING" ? "No requests waiting" : "No clinics here"}</p>
              <p className="text-sm text-muted">{tab === "PENDING" ? "New clinic registration requests will appear here." : "Try another tab or search."}</p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {list.map((c, i) => {
                const st = statusBadge[c.status];
                return (
                  <motion.li key={c.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.03 }}>
                    <button onClick={() => setSelected(c)} className="group w-full text-left grid md:grid-cols-[2fr_1fr_1fr_1fr_40px] gap-x-4 gap-y-1.5 items-center px-6 py-4 hover:bg-blue-light/60 transition-colors">
                      <span className="flex items-center gap-3 min-w-0">
                        <Avatar name={c.name} size={40} />
                        <span className="min-w-0">
                          <span className="block font-bold truncate group-hover:text-primary-dark">{c.name}</span>
                          <span className="block text-xs text-muted truncate">{c.registrationNumber}{c.staffNote ? " · has staff note" : ""}</span>
                        </span>
                      </span>
                      <span className="text-sm text-muted">{c.district}</span>
                      <span className="text-sm text-muted">{timeAgo(c.createdAt)}</span>
                      <span><Badge tone={st.tone}>{st.label}</Badge></span>
                      <ChevronRight size={18} className="hidden md:block text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </div>
      </main>

      <ClinicReview clinic={selected} isAdmin={isAdmin} onClose={() => setSelected(null)} onChanged={load} />
    </>
  );
}

export default function AdminPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppNav />
      <RequireAuth roles={["ADMIN", "SYSTEM_STAFF"]}>
        <AdminDashboard />
      </RequireAuth>
      <footer className="border-t border-border bg-surface mt-auto">
        <div className="max-w-6xl mx-auto px-6 py-5 text-sm text-muted">© 2026 Happy Paws · Admin console</div>
      </footer>
    </div>
  );
}
