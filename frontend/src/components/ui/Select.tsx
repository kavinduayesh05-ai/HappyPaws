import { ChevronDown } from "lucide-react";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  hint?: React.ReactNode;
  error?: string;
}

export default function Select({ label, hint, error, id, className = "", children, ...rest }: SelectProps) {
  const selectId = id ?? rest.name;
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={selectId} className="text-sm font-semibold text-heading">{label}</label>
      <div className="relative">
        <select
          id={selectId}
          {...rest}
          className={`w-full appearance-none min-h-12 rounded-xl bg-surface border pl-4 pr-10 text-base outline-none transition focus:ring-4 ${
            error ? "border-danger focus:ring-[#FEE2E2]" : "border-border focus:border-primary focus:ring-aqua-light"
          }`}
        >
          {children}
        </select>
        <ChevronDown size={18} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted" />
      </div>
      {error ? <span className="text-sm text-danger">{error}</span> : hint ? <span className="text-sm text-muted">{hint}</span> : null}
    </div>
  );
}
