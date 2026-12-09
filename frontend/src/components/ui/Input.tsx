import { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ label, error, hint, id, className = "", ...rest }, ref) {
  const inputId = id ?? rest.name;
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={inputId} className="text-sm font-semibold text-heading">
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        {...rest}
        aria-invalid={!!error}
        className={`min-h-12 rounded-xl bg-surface border px-4 text-base outline-none transition placeholder:text-[#8A97A3] focus:ring-4 ${
          error ? "border-danger focus:ring-[#FEE2E2]" : "border-border focus:border-primary focus:ring-aqua-light"
        }`}
      />
      {error ? <span className="text-sm text-danger">{error}</span> : hint ? <span className="text-sm text-muted">{hint}</span> : null}
    </div>
  );
});

export default Input;
