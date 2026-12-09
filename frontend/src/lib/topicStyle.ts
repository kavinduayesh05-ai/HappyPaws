import { Brush, HeartPulse, LayoutGrid, MoreHorizontal, PawPrint, Soup, Syringe, type LucideIcon } from "lucide-react";
import type { QuestionCategory } from "./types";

export const topicStyle: Record<QuestionCategory | "ALL", { Icon: LucideIcon; bg: string; fg: string }> = {
  ALL: { Icon: LayoutGrid, bg: "bg-aqua-light", fg: "text-primary-dark" },
  VACCINE: { Icon: Syringe, bg: "bg-[#E0F2FE]", fg: "text-[#0369A1]" },
  DISEASE: { Icon: HeartPulse, bg: "bg-[#FCE7F3]", fg: "text-[#BE185D]" },
  FOOD: { Icon: Soup, bg: "bg-[#FEF3C7]", fg: "text-[#B45309]" },
  BEHAVIOUR: { Icon: PawPrint, bg: "bg-[#EDE9FE]", fg: "text-[#6D28D9]" },
  GROOMING: { Icon: Brush, bg: "bg-[#DCFCE7]", fg: "text-[#15803D]" },
  OTHER: { Icon: MoreHorizontal, bg: "bg-blue-light", fg: "text-muted" },
};
