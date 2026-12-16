import { BRAND_CONFIG } from "@/lib/theme";

interface BrandLogoProps {
  variant?: "full" | "compact" | "icon";
  tone?: "dark" | "light";
  showTagline?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = "full",
  tone = "dark",
  showTagline = false,
  className = "",
}: BrandLogoProps) {
  const isLight = tone === "light";
  const boxFill = isLight ? "#0B2418" : "#10291D";
  const primaryText = isLight ? "#071B12" : "var(--color-text)";
  const mutedText = isLight ? "#365342" : "var(--color-text-muted)";
  const accentText = isLight ? "#14532D" : "var(--color-primary)";
  const markSize = variant === "compact" ? 34 : variant === "icon" ? 40 : 42;

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="12"
          fill={boxFill}
          stroke="#20C769"
          strokeWidth="2"
        />
        <path
          d="M14 16.5H29.5L35.5 24L29.5 31.5H17.5C15.567 31.5 14 29.933 14 28V16.5Z"
          stroke="#20C769"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M19 25.5C19 21.5 22.5 19.5 28 19.5C27.5 24.5 25 27.5 20.5 27.5C19.8 27.5 19.2 27.2 19 25.5Z"
          fill="#20C769"
          fillOpacity="0.24"
          stroke="#A7F3C4"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M19.5 26.8C21.5 24.8 23.8 23.2 26.5 22"
          stroke="#A7F3C4"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {variant !== "icon" && (
        <span className="flex flex-col leading-none">
          <span
            className={
              variant === "compact"
                ? "text-base font-bold tracking-tight"
                : "text-xl font-bold tracking-tight"
            }
            style={{ color: primaryText }}
          >
            {BRAND_CONFIG.namePrefix}
            <span style={{ color: accentText }}>{BRAND_CONFIG.nameAccent}</span>
          </span>
          {showTagline && (
            <span
              className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em]"
              style={{ color: mutedText }}
            >
              {BRAND_CONFIG.tagline}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
