import type { QuestionCategory, QuestionStatus } from "./types";

export const categories: { value: QuestionCategory; label: string }[] = [
  { value: "VACCINE", label: "Vaccines" },
  { value: "DISEASE", label: "Diseases & symptoms" },
  { value: "FOOD", label: "Food & nutrition" },
  { value: "BEHAVIOUR", label: "Behaviour" },
  { value: "GROOMING", label: "Grooming" },
  { value: "OTHER", label: "Other" },
];

export const categoryLabel = Object.fromEntries(categories.map((c) => [c.value, c.label])) as Record<QuestionCategory, string>;

export const statusInfo: Record<QuestionStatus, { label: string; tone: "info" | "success" | "neutral" | "danger" }> = {
  OPEN: { label: "Open", tone: "info" },
  ANSWERED: { label: "Answered", tone: "success" },
  RESOLVED: { label: "Resolved", tone: "neutral" },
  HIDDEN: { label: "Hidden", tone: "danger" },
};

export function initials(name: string) {
  return name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
