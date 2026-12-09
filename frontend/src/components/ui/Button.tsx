import { Loader2 } from "lucide-react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  full?: boolean;
}

const styles: Record<Variant, string> = {
  primary: "bg-primary-dark hover:bg-primary text-white shadow-[0_8px_20px_rgba(0,109,104,0.25)]",
  secondary: "bg-surface border-[1.5px] border-primary text-primary-dark hover:bg-aqua-light",
  ghost: "text-primary-dark hover:bg-aqua-light",
  danger: "bg-surface border-[1.5px] border-danger text-danger hover:bg-[#FEE2E2]",
};

export default function Button({ variant = "primary", loading, full, className = "", children, disabled, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 min-h-12 px-6 rounded-xl font-bold transition active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed ${styles[variant]} ${full ? "w-full" : ""} ${className}`}
    >
      {loading && <Loader2 size={18} className="animate-spin" />}
      {children}
    </button>
  );
}
