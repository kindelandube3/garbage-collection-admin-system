import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
}: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-12 text-center"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border-strong)",
      }}
    >
      <div
        className="flex h-12 w-12 items-center justify-center rounded-xl border"
        style={{
          backgroundColor: "var(--color-bg)",
          borderColor: "var(--color-border)",
          color: "var(--color-primary-soft)",
        }}
      >
        {icon || (
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M3 10h18" />
          </svg>
        )}
      </div>
      <h3 className="mt-4 text-base font-semibold">{title}</h3>
      <p
        className="mt-1.5 max-w-md text-xs leading-relaxed sm:text-sm"
        style={{ color: "var(--color-text-muted)" }}
      >
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
