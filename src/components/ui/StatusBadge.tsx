import type { CSSProperties } from "react";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "neutral";

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  withDot?: boolean;
  className?: string;
}

const TONE_STYLES: Record<BadgeTone, CSSProperties> = {
  success: {
    backgroundColor: "var(--color-success-bg)",
    color: "var(--color-success-text)",
    borderColor: "var(--color-success-border)",
  },
  warning: {
    backgroundColor: "var(--color-warning-bg)",
    color: "var(--color-warning-text)",
    borderColor: "var(--color-warning-border)",
  },
  danger: {
    backgroundColor: "var(--color-danger-bg)",
    color: "var(--color-danger-text)",
    borderColor: "var(--color-danger-border)",
  },
  info: {
    backgroundColor: "var(--color-info-bg)",
    color: "var(--color-info-text)",
    borderColor: "var(--color-info-border)",
  },
  neutral: {
    backgroundColor: "var(--color-surface-elevated)",
    color: "var(--color-text-muted)",
    borderColor: "var(--color-border)",
  },
};

const DOT_COLORS: Record<BadgeTone, string> = {
  success: "var(--color-success)",
  warning: "var(--color-warning)",
  danger: "var(--color-danger)",
  info: "var(--color-info)",
  neutral: "var(--color-text-muted)",
};

export function StatusBadge({
  label,
  tone = "neutral",
  withDot = false,
  className = "",
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-tight ${className}`}
      style={TONE_STYLES[tone]}
    >
      {withDot && (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: DOT_COLORS[tone] }}
          aria-hidden="true"
        />
      )}
      {label}
    </span>
  );
}
