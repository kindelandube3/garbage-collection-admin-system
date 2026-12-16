export const BRAND_CONFIG = {
  name: "EcoCollect",
  namePrefix: "Eco",
  nameAccent: "Collect",
  adminTitle: "EcoCollect Admin",
  tagline: "Cleaner Cities. Smarter Collections.",
  assets: {
    logoSvg: "/brand/logo.svg",
    iconSvg: "/brand/icon.svg",
    heroTruckPhoto: "/images/hero-collection-truck.jpg",
    loginScenePhoto: "/images/login-operations-scene.jpg",
  },
} as const;

export const THEME_TOKENS = {
  colors: {
    bgMain: "#071B12",
    bgSidebar: "#0B2418",
    surfacePrimary: "#10291D",
    surfaceElevated: "#163627",
    surfaceHover: "#1B4230",
    primary: "#20C769",
    primaryHover: "#19B25C",
    primaryDeep: "#14532D",
    primarySoft: "#A7F3C4",
    textMain: "#F5F7F5",
    textSecondary: "#A6B5AA",
    textMuted: "#7E9385",
    border: "#294536",
    borderStrong: "#385D49",
    warning: "#E9A23B",
    error: "#EF6464",
    info: "#60A5FA",
  },
  typography: {
    sans: "var(--font-inter), Inter, system-ui, -apple-system, sans-serif",
    mono: "var(--font-jetbrains-mono), 'JetBrains Mono', ui-monospace, monospace",
  },
  radii: {
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.25rem",
    full: "9999px",
  },
  shadows: {
    card: "0 10px 30px -12px rgba(2, 12, 8, 0.55)",
    elevated: "0 18px 40px -16px rgba(2, 12, 8, 0.72)",
    activeGlow: "0 0 0 1px rgba(32, 199, 105, 0.35), 0 8px 24px -6px rgba(32, 199, 105, 0.28)",
    focusRing: "0 0 0 3px rgba(32, 199, 105, 0.35)",
  },
  transitions: {
    fast: "150ms cubic-bezier(0.2, 0.8, 0.2, 1)",
    normal: "220ms cubic-bezier(0.2, 0.8, 0.2, 1)",
    slow: "360ms cubic-bezier(0.2, 0.8, 0.2, 1)",
  },
} as const;

export const BRAND_SWATCHES = [
  {
    name: "Main Background",
    token: "--color-bg",
    hex: THEME_TOKENS.colors.bgMain,
    usage: "App canvas & page backdrop",
  },
  {
    name: "Sidebar Forest",
    token: "--color-sidebar",
    hex: THEME_TOKENS.colors.bgSidebar,
    usage: "Vertical navigation rail",
  },
  {
    name: "Primary Surface",
    token: "--color-surface",
    hex: THEME_TOKENS.colors.surfacePrimary,
    usage: "Cards, tables, and panels",
  },
  {
    name: "Elevated Surface",
    token: "--color-surface-elevated",
    hex: THEME_TOKENS.colors.surfaceElevated,
    usage: "Dropdowns, active cards, inputs",
  },
  {
    name: "Primary Green",
    token: "--color-primary",
    hex: THEME_TOKENS.colors.primary,
    usage: "Primary actions & active states",
  },
  {
    name: "Deep Green",
    token: "--color-primary-deep",
    hex: THEME_TOKENS.colors.primaryDeep,
    usage: "Subtle accents & overlays",
  },
  {
    name: "Soft Green",
    token: "--color-primary-soft",
    hex: THEME_TOKENS.colors.primarySoft,
    usage: "Highlights & positive trends",
  },
  {
    name: "Main Text",
    token: "--color-text",
    hex: THEME_TOKENS.colors.textMain,
    usage: "Headings and primary body",
  },
  {
    name: "Secondary Text",
    token: "--color-text-muted",
    hex: THEME_TOKENS.colors.textSecondary,
    usage: "Labels, metadata, subtitles",
  },
  {
    name: "Border Slate",
    token: "--color-border",
    hex: THEME_TOKENS.colors.border,
    usage: "Card outlines & table dividers",
  },
  {
    name: "Warning Amber",
    token: "--color-warning",
    hex: THEME_TOKENS.colors.warning,
    usage: "Due-soon bills & part-paid",
  },
  {
    name: "Error Red",
    token: "--color-danger",
    hex: THEME_TOKENS.colors.error,
    usage: "Overdue balances & failed sends",
  },
  {
    name: "Information Blue",
    token: "--color-info",
    hex: THEME_TOKENS.colors.info,
    usage: "Scheduled notices & info states",
  },
] as const;
