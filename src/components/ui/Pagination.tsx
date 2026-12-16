interface PaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs"
    >
      <p style={{ color: "var(--color-text-muted)" }}>
        Showing{" "}
        <span className="font-mono-numeric font-semibold" style={{ color: "var(--color-text)" }}>
          {start}–{end}
        </span>{" "}
        of{" "}
        <span className="font-mono-numeric font-semibold" style={{ color: "var(--color-text)" }}>
          {totalItems}
        </span>
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="eco-btn-secondary px-3 py-1.5 text-xs"
        >
          Previous
        </button>
        <span className="font-mono-numeric px-2" style={{ color: "var(--color-text-muted)" }}>
          {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="eco-btn-secondary px-3 py-1.5 text-xs"
        >
          Next
        </button>
      </div>
    </nav>
  );
}
