import { initials } from "@/lib/labels";

export default function Avatar({ name, size = 40, dark = false }: { name: string; size?: number; dark?: boolean }) {
  return (
    <span
      className={`shrink-0 rounded-full flex items-center justify-center font-bold ${dark ? "bg-primary-dark text-white" : "bg-aqua-light text-primary-dark"}`}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials(name)}
    </span>
  );
}
