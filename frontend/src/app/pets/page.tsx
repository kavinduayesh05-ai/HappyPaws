"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { PawPrint, Pencil, Plus, Syringe, Trash2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import PageHeader from "@/components/ui/PageHeader";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/context/ToastContext";
import { api, ApiError } from "@/lib/api";
import type { Pet } from "@/lib/types";

const blank = { name: "", species: "Dog", breed: "", birthDate: "", weightKg: "", gender: "", vaccinated: false };
type Form = typeof blank;

function PetsManager({ onCount }: { onCount: (n: number) => void }) {
  const toast = useToast();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState<Form>(blank);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Pet | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = () =>
    api<Pet[]>("/api/pets")
      .then((p) => {
        setPets(p);
        onCount(p.length);
      })
      .catch((e) => toast("error", e.message))
      .finally(() => setLoaded(true));

  useEffect(() => {
    load();
  }, []);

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
      load();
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
      load();
    } catch (err) {
      toast("error", err instanceof ApiError && err.status === 409 ? `${toDelete.name} is linked to a question, so it can't be removed.` : "Couldn't remove pet");
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });

  if (!loaded) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-[236px] rounded-3xl" />)}
      </div>
    );
  }

  return (
    <>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {pets.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            whileHover={{ y: -4 }}
            className="bg-surface border border-border rounded-3xl p-6 flex flex-col gap-4 hover:shadow-[0_14px_34px_rgba(0,109,104,0.1)] transition-shadow"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-14 h-14 shrink-0 rounded-2xl bg-aqua-light flex items-center justify-center">
                  <PawPrint size={28} className="text-primary-dark" />
                </span>
                <div className="min-w-0">
                  <div className="text-lg font-bold truncate">{p.name}</div>
                  <div className="text-sm text-muted truncate">{p.breed ? `${p.breed} · ` : ""}{p.species}</div>
                </div>
              </div>
              {p.vaccinated && <Badge tone="success"><Syringe size={12} /> Vaccinated</Badge>}
            </div>
            <div className="grid grid-cols-3 gap-2 bg-blue-light rounded-2xl p-3 text-center">
              {[["Age", p.age ?? "–"], ["Weight", p.weightKg ? `${p.weightKg} kg` : "–"], ["Gender", p.gender ?? "–"]].map(([k, v]) => (
                <div key={k}>
                  <div className="text-xs text-muted">{k}</div>
                  <div className="text-sm font-bold">{v}</div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" className="flex-1 min-h-10" onClick={() => openForm(p)}>
                <Pencil size={15} /> Edit
              </Button>
              <Button variant="danger" size="sm" className="min-h-10 w-10 px-0" onClick={() => setToDelete(p)} aria-label={`Remove ${p.name}`}>
                <Trash2 size={16} />
              </Button>
            </div>
          </motion.div>
        ))}

        <motion.button
          onClick={() => openForm()}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: pets.length * 0.06 }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.98 }}
          className={`group rounded-3xl border-2 border-dashed border-[#B9D9D6] hover:border-primary bg-surface/60 hover:bg-aqua-light/50 transition-colors flex flex-col items-center justify-center gap-3 p-8 text-center ${
            pets.length === 0 ? "sm:col-span-2 lg:col-span-3 min-h-[260px]" : "min-h-[236px]"
          }`}
        >
          <span className="w-14 h-14 rounded-2xl bg-aqua-light group-hover:bg-primary-dark flex items-center justify-center transition-colors">
            <Plus size={28} className="text-primary-dark group-hover:text-white transition-colors" />
          </span>
          <span className="text-lg font-bold text-primary-dark">Add a pet</span>
          <span className="text-sm text-muted max-w-[260px]">
            {pets.length === 0 ? "Add your first pet to get more specific advice from clinics." : "Name, breed, age and vaccination status."}
          </span>
        </motion.button>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={save}
        size="lg"
        icon={PawPrint}
        title={editingId ? "Edit pet" : "Add a pet"}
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
          <label className="flex items-center gap-3 text-sm font-semibold cursor-pointer bg-blue-light rounded-xl px-4 py-3.5">
            <input type="checkbox" checked={form.vaccinated} onChange={set("vaccinated")} className="w-5 h-5 accent-[#008F83]" />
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

export default function PetsPage() {
  const [count, setCount] = useState<number | null>(null);
  return (
    <AppShell
      guard={["OWNER"]}
      header={
        <PageHeader
          title="My pets"
          description="Clinics see these details when you ask a question about a pet."
          actions={count ? <span className="text-sm font-semibold text-muted bg-background border border-border rounded-full px-4 py-1.5">{count} {count === 1 ? "pet" : "pets"}</span> : null}
        />
      }
    >
      <PetsManager onCount={setCount} />
    </AppShell>
  );
}
