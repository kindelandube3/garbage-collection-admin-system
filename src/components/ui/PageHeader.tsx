import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  titleAccent?: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  titleAccent,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="space-y-1.5">
        {eyebrow && (
          <p
            className="text-xs font-semibold uppercase tracking-[0.12em]"
            style={{ color: "var(--color-primary-soft)" }}
          >
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {title}{" "}
          {titleAccent && (
            <span
              className="font-editorial-italic text-3xl sm:text-4xl"
              style={{ color: "var(--color-primary-soft)" }}
            >
              {titleAccent}
            </span>
          )}
        </h1>
        {description && (
          <p
            className="max-w-2xl text-sm leading-relaxed"
            style={{ color: "var(--color-text-muted)" }}
          >
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {actions}
        </div>
      )}
    </header>
  );
}
