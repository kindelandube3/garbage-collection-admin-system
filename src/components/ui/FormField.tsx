import type { ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  helperText?: string;
  error?: string | null;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  required = false,
  helperText,
  error,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-wider"
        style={{
          color: error ? "var(--color-danger-text)" : "var(--color-text-muted)",
        }}
      >
        {label}
        {required && (
          <span className="ml-1" style={{ color: "var(--color-primary)" }}>
            *
          </span>
        )}
      </label>

      {children}

      {error ? (
        <p
          role="alert"
          className="text-xs font-medium"
          style={{ color: "var(--color-danger-text)" }}
        >
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs" style={{ color: "var(--color-text-subtle)" }}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
