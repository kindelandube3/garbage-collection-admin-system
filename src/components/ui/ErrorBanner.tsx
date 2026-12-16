interface ErrorBannerProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorBanner({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-3.5"
      style={{
        backgroundColor: "var(--color-danger-bg)",
        borderColor: "var(--color-danger-border)",
        color: "var(--color-danger-text)",
      }}
    >
      <div className="space-y-0.5">
        <p className="text-xs font-semibold uppercase tracking-wider">{title}</p>
        <p className="text-sm">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="eco-btn-secondary px-3 py-1.5 text-xs"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}
