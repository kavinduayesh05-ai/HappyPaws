import Link from "next/link";
import { PawPrint } from "lucide-react";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className={`w-10 h-10 rounded-[11px] flex items-center justify-center ${light ? "bg-primary" : "bg-primary-dark"}`}>
        <PawPrint className="text-white" size={22} />
      </span>
      <span className={`text-xl font-bold ${light ? "text-white" : "text-heading"}`}>
        Happy <span className={light ? "text-aqua-light" : "text-primary"}>Paws</span>
      </span>
    </Link>
  );
}
