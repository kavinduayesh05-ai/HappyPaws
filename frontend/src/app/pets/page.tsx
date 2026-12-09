"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { MessageCircleQuestion, PawPrint, Pencil, Plus, ShieldAlert, ShieldCheck, Syringe, Trash2 } from "lucide-react";
import AppNav from "@/components/AppNav";
import RequireAuth from "@/components/RequireAuth";
import HeroHeader from "@/components/ui/HeroHeader";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/context/ToastContext";
import { api, ApiError } from "@/lib/api";
import { styleFor } from "@/lib/speciesStyle";
import type { Pet } from "@/lib/types";

const blank = { name: "", species: "Dog", breed: "", birthDate: "", weightKg: "", gender: "", vaccinated: false };
type Form = typeof blank;

function PetCard({ p, i, onEdit, onDelete }: { p: Pet; i: number; onEdit: () => void; onDelete: () => void }) {
  const s = styleFor(p.species);
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.06 }}
      className="group bg-surface border border-border rounded-3xl overflow-hidden flex flex-col hover:shadow-[0_22px_44px_-16px_rgba(0,109,104,0.28)] hover:-translate-y-1 transition-all duration-300"
    >
      <div className={`relative h-24 bg-gradient-to-br ${s.band}`}>
        <s.Icon aria-hidden="true" size={110} className="absolute -right-3 -bottom-6 text-white/40 rotate-[-12deg]" />
        <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
          <button onClick={onEdit} aria-label={`Edit ${p.name}`} className="w-9 h-9 rounded-xl bg-white/90 hover:bg-white flex items-center justify-center text-heading shadow-sm">
            <Pencil size={15} />
          </button>
          <button onClick={onDelete} aria-label={`Remove ${p.name}`} className="w-9 h-9 rounded-xl bg-white/90 hover:bg-white flex items-center justify-center text-danger shadow-sm">
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div className="px-6 pb-6 -mt-10 flex flex-col gap-4 flex-1">
        <div className="flex items-end gap-4">
          <span className={`w-20 h-20 rounded-3xl ${s.tile} border-4 border-white shadow-md flex items-center justify-center`}>
            <s.Icon size={38} className={s.fg} />
          </span>
          <div className="pb-1 min-w-0">
            <h3 className="text-xl font-extrabold truncate">{p.name}</h3>
            <p className="text-sm text-muted truncate">{p.breed ? `${p.breed} · ` : ""}{p.species}</p>
          </div>
        </div>

        <dl className="grid grid-cols-3 rounded-2xl border border-border divide-x divide-border">
          {[["Age", p.age ?? "—"], ["Weight", p.weightKg ? `${p.weightKg} kg` : "—"], ["Gender", p.gender ?? "—"]].map(([k, v]) => (
            <div key={k} className="py-3 text-center">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">{k}</dt>
              <dd className="text-sm font-bold mt-0.5">{v}</dd>
            </div>
          ))}
        </dl>

        <div className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${p.vaccinated ? "bg-[#ECFDF5] text-[#047857]" : "bg-[#FFF7ED] text-[#C2410C]"}`}>
          {p.vaccinated ? <ShieldCheck size={18} /> : <ShieldAlert size={18} />}
          {p.vaccinated ? "Vaccinations up to date" : "Vaccinations not recorded"}
        </div>

        <Link
          href={`/questions/ask?petId=${p.id}`}
          className="mt-auto inline-flex items-center justify-center gap-2 h-11 rounded-xl border border-border font-bold text-sm text-primary-dark hover:bg-aqua-light hover:border-[#B9D9D6] transition-colors"
        >
          <MessageCircleQuestion size={17} /> Ask about {p.name}
        </Link>
      </div>
    </motion.div>
  );
}

function PetsManager({ pets, loaded, reload }: { pets: Pet[]; loaded: boolean; reload: () => void }) {
  const toast = useToast();
  const [form, setForm] = useState<Form>(blank);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Pet | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const openForm = (p?: Pet) => {
    setForm(p ? {
      name: p.name, species: p.species, breed: p.breed ?? "", birthDate: p.birthDate ?? "",
      weightKg: p.weightKg?.toString() ?? "", gender: p.gender ?? "", vaccinated: p.vaccinated,
    } : blank);
    setEditingId(p?.id ?? null);
    setErrors({});
    setFormError("");
    setOpen(true);
  };

  useEffect(() => {
    const onOpen = () => openForm();
    window.addEventListener("open-add-pet", onOpen);
    return () => window.removeEventListener("open-add-pet", onOpen);
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setFormError("");
    const body = {
      name: form.name, species: form.species, breed: form.breed || null, birthDate: form.birthDate || null,
      weightKg: form.weightKg ? Number(form.weightKg) : null, gender: form.gender || null, vaccinated: form.vaccinated,
    };
    try {
      await api(editingId ? `/api/pets/${editingId}` : "/api/pets", { method: editingId ? "PUT" : "POST", json: body });
      setOpen(false);
      toast("success", editingId ? `${form.name} updated` : `${form.name} added to your pets`);
      reload();
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      setFormError(err instanceof Error ? err.message : "Couldn't save pet");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api(`/api/pets/${toDelete.id}`, { method: "DELETE" });
      toast("success", `${toDelete.name} removed`);
      reload();
    } catch (err) {
      toast("error", err instanceof ApiError && err.status === 409 ? `${toDelete.name} is linked to a question, so it can't be removed.` : "Couldn't remove pet");
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });

  const preview = styleFor(form.species);

  return (
    <>
      {!loaded ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-[380px] rounded-3xl" />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {pets.map((p, i) => (
            <PetCard key={p.id} p={p} i={i} onEdit={() => openForm(p)} onDelete={() => setToDelete(p)} />
          ))}

          <motion.button
            onClick={() => openForm()}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: pets.length * 0.06 }}
            className={`group rounded-3xl border-2 border-dashed border-[#B9D9D6] hover:border-primary bg-surface hover:bg-aqua-light/40 transition-colors flex flex-col items-center justify-center gap-3 p-8 text-center ${
              pets.length === 0 ? "sm:col-span-2 lg:col-span-3 min-h-[300px]" : "min-h-[380px]"
            }`}
          >
            <span className="w-16 h-16 rounded-2xl bg-aqua-light group-hover:bg-primary-dark group-hover:rotate-90 flex items-center justify-center transition-all duration-300">
              <Plus size={30} className="text-primary-dark group-hover:text-white transition-colors" />
            </span>
            <span className="text-lg font-extrabold text-heading">{pets.length === 0 ? "Add your first pet" : "Add another pet"}</span>
            <span className="text-sm text-muted max-w-[260px]">Clinics give better advice when they know your pet&apos;s age, breed and weight.</span>
          </motion.button>
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={save}
        size="lg"
        icon={preview.Icon}
        title={editingId ? `Edit ${form.name || "pet"}` : "Add a pet"}
        description={editingId ? "Update your pet's details." : "Tell clinics a little about your pet."}
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editingId ? "Save changes" : "Add pet"}</Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          {formError && <Alert>{formError}</Alert>}
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Name" name="name" required autoFocus placeholder="Max" value={form.name} onChange={set("name")} error={errors.name} />
            <Select label="Species" name="species" value={form.species} onChange={set("species")}>
              {["Dog", "Cat", "Bird", "Rabbit", "Fish", "Other"].map((s) => <option key={s}>{s}</option>)}
            </Select>
            <Input label="Breed" name="breed" placeholder="Labrador" value={form.breed} onChange={set("breed")} error={errors.breed} />
            <Select label="Gender" name="gender" value={form.gender} onChange={set("gender")}>
              <option value="">Not specified</option>
              <option>Male</option>
              <option>Female</option>
            </Select>
            <Input label="Birth date" name="birthDate" type="date" value={form.birthDate} onChange={set("birthDate")} error={errors.birthDate} />
            <Input label="Weight (kg)" name="weightKg" type="number" step="0.1" min="0" placeholder="12" value={form.weightKg} onChange={set("weightKg")} error={errors.weightKg} />
          </div>
          <label className={`flex items-center gap-3 text-sm font-semibold cursor-pointer rounded-xl px-4 py-3.5 border transition-colors ${form.vaccinated ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]" : "bg-blue-light border-transparent"}`}>
            <input type="checkbox" checked={form.vaccinated} onChange={set("vaccinated")} className="w-5 h-5 accent-[#008F83]" />
            <Syringe size={17} />
            Vaccinations are up to date
          </label>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title={`Remove ${toDelete?.name ?? "pet"}?`}
        message="This removes the pet from your profile. Pets linked to a question can't be removed."
        confirmText="Remove pet"
      />
    </>
  );
}

function PetsPageInner() {
  const toast = useToast();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loaded, setLoaded] = useState(false);

  const load = () =>
    api<Pet[]>("/api/pets")
      .then(setPets)
      .catch((e) => toast("error", e.message))
      .finally(() => setLoaded(true));

  useEffect(() => {
    load();
  }, []);

  const vaccinated = pets.filter((p) => p.vaccinated).length;

  return (
    <>
      <HeroHeader
        eyebrow={{ Icon: PawPrint, text: "Your pet profiles" }}
        title="My pets"
        description="Keep your pets' details up to date. Clinics see them when you ask a question, so their advice fits your pet."
        actions={
          <button
            onClick={() => window.dispatchEvent(new Event("open-add-pet"))}
            className="h-12 inline-flex items-center justify-center gap-2 px-6 rounded-2xl bg-secondary hover:bg-[#1A9C94] text-white font-bold shadow-[0_10px_30px_rgba(0,0,0,0.18)] transition-colors"
          >
            <Plus size={19} /> Add a pet
          </button>
        }
        stats={loaded ? [
          { Icon: PawPrint, value: pets.length, label: pets.length === 1 ? "pet" : "pets" },
          { Icon: ShieldCheck, value: vaccinated, label: "vaccinated" },
          { Icon: ShieldAlert, value: pets.length - vaccinated, label: "need vaccination records" },
        ] : undefined}
      />
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">
        <PetsManager pets={pets} loaded={loaded} reload={load} />
      </main>
    </>
  );
}

export default function PetsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppNav />
      <RequireAuth roles={["OWNER"]}>
        <PetsPageInner />
      </RequireAuth>
      <footer className="border-t border-border bg-surface mt-auto">
        <div className="max-w-6xl mx-auto px-6 py-5 text-sm text-muted">© 2026 Happy Paws · Verified veterinary advice in Sri Lanka</div>
      </footer>
    </div>
  );
}
