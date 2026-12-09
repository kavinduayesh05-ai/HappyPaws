import { HeartPulse, Stethoscope, UserRound } from "lucide-react";
import type { StaffTitle } from "@/lib/types";

export const staffTitleLabel: Record<StaffTitle, string> = {
  VETERINARY_SURGEON: "Veterinary surgeon",
  VET_NURSE: "Vet nurse",
  ASSISTANT: "Clinic assistant",
};

const styles: Record<StaffTitle, { Icon: typeof Stethoscope; cls: string }> = {
  VETERINARY_SURGEON: { Icon: Stethoscope, cls: "bg-primary-dark text-white" },
  VET_NURSE: { Icon: HeartPulse, cls: "bg-aqua-light text-primary-dark" },
  ASSISTANT: { Icon: UserRound, cls: "bg-background border border-border text-muted" },
};

export default function TitleTag({ title }: { title: StaffTitle | null | undefined }) {
  if (!title) return null;
  const { Icon, cls } = styles[title];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${cls}`}>
      <Icon size={12} /> {staffTitleLabel[title]}
    </span>
  );
}
