import Link from "next/link";
import { Loader2 } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "danger-solid";
type Size = "md" | "sm";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary-dark hover:bg-primary text-white shadow-[0_6px_16px_rgba(0,109,104,0.22)]",
  secondary: "bg-surface border border-border text-heading hover:border-primary hover:bg-aqua-light/60",
  ghost: "text-primary-dark hover:bg-aqua-light/70",
  danger: "bg-surface border border-[#F5C2C2] text-danger hover:bg-[#FEF2F2]",
  "danger-solid": "bg-danger hover:bg-[#B91C1C] text-white",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-5 text-[15px] rounded-xl",
  sm: "min-h-9 px-3.5 text-sm rounded-lg",
};

export function buttonClass(variant: ButtonVariant = "primary", size: Size = "md", full = false) {
  return `inline-flex items-center justify-center gap-2 font-bold transition active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-aqua-light ${variants[variant]} ${sizes[size]} ${full ? "w-full" : ""}`;
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: Size;
  loading?: boolean;
  full?: boolean;
}

export default function Button({ variant = "primary", size = "md", loading, full, className = "", children, disabled, ...rest }: ButtonProps) {
  return (
    <button {...rest} disabled={disabled || loading} className={`${buttonClass(variant, size, full)} ${className}`}>
      {loading && <Loader2 size={17} className="animate-spin" />}
      {children}
    </button>
  );
}

export function LinkButton({ href, variant = "primary", size = "md", full, className = "", children }: {
  href: string; variant?: ButtonVariant; size?: Size; full?: boolean; className?: string; children: React.ReactNode;
}) {
  return (
    <Link href={href} className={`${buttonClass(variant, size, full)} ${className}`}>
      {children}
    </Link>
  );
}
