interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export default function Textarea({ label, error, id, className = "", ...rest }: TextareaProps) {
  const inputId = id ?? rest.name;
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={inputId} className="text-sm font-semibold text-heading">
        {label}
      </label>
      <textarea
        id={inputId}
        rows={4}
        {...rest}
        aria-invalid={!!error}
        className={`rounded-xl bg-surface border px-4 py-3 text-base outline-none transition resize-y placeholder:text-[#8A97A3] focus:ring-4 ${
          error ? "border-danger focus:ring-[#FEE2E2]" : "border-border focus:border-primary focus:ring-aqua-light"
        }`}
      />
      {error && <span className="text-sm text-danger">{error}</span>}
    </div>
  );
}
