import { Bird, Cat, Dog, Fish, PawPrint, Rabbit, type LucideIcon } from "lucide-react";

export const speciesStyle: Record<string, { Icon: LucideIcon; band: string; tile: string; fg: string }> = {
  Dog: { Icon: Dog, band: "from-[#FDE68A] to-[#FCD34D]", tile: "bg-[#FEF3C7]", fg: "text-[#B45309]" },
  Cat: { Icon: Cat, band: "from-[#DDD6FE] to-[#C4B5FD]", tile: "bg-[#EDE9FE]", fg: "text-[#6D28D9]" },
  Bird: { Icon: Bird, band: "from-[#BAE6FD] to-[#7DD3FC]", tile: "bg-[#E0F2FE]", fg: "text-[#0369A1]" },
  Rabbit: { Icon: Rabbit, band: "from-[#FBCFE8] to-[#F9A8D4]", tile: "bg-[#FCE7F3]", fg: "text-[#BE185D]" },
  Fish: { Icon: Fish, band: "from-[#A7F3D0] to-[#6EE7B7]", tile: "bg-[#D1FAE5]", fg: "text-[#047857]" },
  Other: { Icon: PawPrint, band: "from-[#D8F2F0] to-[#A7E3DE]", tile: "bg-aqua-light", fg: "text-primary-dark" },
};

export const styleFor = (species: string) => speciesStyle[species] ?? speciesStyle.Other;
