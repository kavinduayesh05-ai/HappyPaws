"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertTriangle, Lightbulb } from "lucide-react";
import AppShell from "@/components/AppShell";
import PageHeader from "@/components/ui/PageHeader";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Select from "@/components/ui/Select";
import Button, { LinkButton } from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useToast } from "@/context/ToastContext";
import { api, ApiError } from "@/lib/api";
import { categories } from "@/lib/labels";
import type { Pet, PublicClinic, QuestionCategory, QuestionDetail } from "@/lib/types";

const tips = [
  "When did it start, and is it getting better or worse?",
  "Is your pet eating, drinking and going to the toilet normally?",
  "Any recent changes in food, routine or environment?",
  "Choose the pet so clinics can see age, breed and weight.",
];

function AskForm() {
  const router = useRouter();
  const toast = useToast();
  const [pets, setPets] = useState<Pet[]>([]);
  const [clinics, setClinics] = useState<PublicClinic[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<QuestionCategory | "">("");
  const [petId, setPetId] = useState("");
  const [clinicId, setClinicId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<Pet[]>("/api/pets").then(setPets).catch(() => {});
    api<PublicClinic[]>("/api/clinics").then(setClinics).catch(() => {});
    const pre = new URLSearchParams(window.location.search).get("petId");
    if (pre) setPetId(pre);
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setErrors({});
    if (!category) {
      setErrors({ category: "Choose a topic" });
      return;
    }
    setLoading(true);
    try {
      const q = await api<QuestionDetail>("/api/questions", {
        method: "POST",
        json: { title, description, category, petId: petId ? Number(petId) : null, targetClinicId: clinicId ? Number(clinicId) : null },
      });
      toast("success", "Question posted. We'll email you when a clinic answers.");
      router.push(`/questions/${q.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      setError(err instanceof Error ? err.message : "Couldn't post your question");
      setLoading(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
      <form onSubmit={onSubmit} className="bg-surface border border-border rounded-3xl overflow-hidden">
        <div className="p-7 md:p-8 flex flex-col gap-6">
          {error && <Alert>{error}</Alert>}

          <Input label="Title" name="title" required minLength={10} maxLength={200} placeholder="My dog has been vomiting since yesterday" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} hint={`${title.length}/200 · at least 10 characters`} />

          <Textarea label="Describe the problem" name="description" required minLength={20} rows={7} placeholder="Give as much detail as you can…" value={description} onChange={(e) => setDescription(e.target.value)} error={errors.description} />

          <div className="flex flex-col gap-2.5">
            <span className="text-sm font-semibold">Topic</span>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  type="button"
                  key={c.value}
                  onClick={() => setCategory(c.value)}
                  aria-pressed={category === c.value}
                  className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                    category === c.value ? "bg-primary-dark text-white border-primary-dark" : "bg-surface border-border hover:border-primary"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            {errors.category && <span className="text-sm text-danger">{errors.category}</span>}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Select
              label="Which pet?"
              name="pet"
              value={petId}
              onChange={(e) => setPetId(e.target.value)}
              hint={pets.length === 0 ? <>No pets yet. <Link href="/pets" className="font-semibold text-primary-dark underline">Add one</Link></> : undefined}
            >
              <option value="">Not about a specific pet</option>
              {pets.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.breed ?? p.species}</option>)}
            </Select>
            <Select label="Ask who?" name="clinic" value={clinicId} onChange={(e) => setClinicId(e.target.value)} hint="Choose a clinic, or let any verified clinic answer.">
              <option value="">All clinics</option>
              {clinics.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.district}</option>)}
            </Select>
          </div>
        </div>

        <div className="flex justify-end gap-3 px-7 md:px-8 py-4 border-t border-border bg-background">
          <LinkButton href="/questions" variant="ghost">Cancel</LinkButton>
          <Button type="submit" loading={loading}>Post question</Button>
        </div>
      </form>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
        <div className="bg-surface border border-border rounded-3xl p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-9 h-9 rounded-xl bg-aqua-light flex items-center justify-center"><Lightbulb size={18} className="text-primary-dark" /></span>
            <h2 className="font-bold">Tips for a faster answer</h2>
          </div>
          <ul className="flex flex-col gap-3">
            {tips.map((t) => (
              <li key={t} className="flex gap-2.5 text-sm text-muted leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary mt-2 shrink-0" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-[#FFF7ED] border border-[#FED7AA] rounded-3xl p-6 flex gap-3">
          <AlertTriangle size={22} className="text-[#C2410C] shrink-0" />
          <div>
            <h2 className="font-bold text-[#9A3412]">Is it an emergency?</h2>
            <p className="text-sm text-[#9A3412] leading-relaxed mt-1">
              If your pet is struggling to breathe, bleeding heavily or has collapsed, go to the nearest clinic straight away.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default function AskPage() {
  return (
    <AppShell
      guard={["OWNER"]}
      header={
        <PageHeader
          title="Ask the clinics"
          description="Verified vets will reply as comments, and you'll get an email when they do."
          breadcrumbs={[{ href: "/questions", label: "Questions" }]}
        />
      }
    >
      <AskForm />
    </AppShell>
  );
}
