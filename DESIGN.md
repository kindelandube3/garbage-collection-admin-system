# EcoCollect Design System Specification (`DESIGN.md`)

**Brand:** EcoCollect — *Cleaner Cities. Smarter Collections.*  
**Theme:** Dark Forest Enterprise SaaS  
**Target Tools:** Next.js 15 + Tailwind CSS 4 + Google Stitch Design Collaboration

---

## 1. Brand & Semantic Colour Tokens (`src/app/globals.css`, `src/lib/theme.ts`)

| Token | Hex / Value | Role |
| --- | --- | --- |
| `--color-bg` | `#071B12` | Primary application canvas |
| `--color-sidebar` | `#0B2418` | Vertical navigation rail & table headers |
| `--color-surface` | `#10291D` | Cards, panels, modals, tables |
| `--color-surface-elevated` | `#163627` | Dropdowns, hover rows, secondary buttons |
| `--color-surface-hover` | `#1B4230` | Active hover surface |
| `--color-primary` | `#20C769` | Primary CTA buttons, active indicators |
| `--color-primary-hover` | `#19B25C` | Primary CTA hover |
| `--color-primary-deep` | `#14532D` | Subtle brand fills & photographic scrims |
| `--color-primary-soft` | `#A7F3C4` | Positive trends, mono identifiers, italic accents |
| `--color-text` | `#F5F7F5` | Primary headings & body copy |
| `--color-text-muted` | `#A6B5AA` | Descriptions, metadata, table headers |
| `--color-text-subtle` | `#7E9385` | Section eyebrows & placeholders |
| `--color-border` | `#294536` | Card outlines & table dividers |
| `--color-border-strong` | `#385D49` | Hover borders & elevated menus |
| `--color-warning` | `#E9A23B` | Due-soon, part-paid, maintenance warnings |
| `--color-danger` | `#EF6464` | Overdue, missed, failed, licence expiry alerts |
| `--color-info` | `#60A5FA` | Scheduled notices & informational badges |

**Glow Discipline:** Reserve green glow (`--shadow-active-glow`) strictly for the active sidebar link, primary CTA buttons, and keyboard focus rings (`--shadow-focus-ring`).

---

## 2. Typography Hierarchy (`src/app/layout.tsx`)

- **Interface & Headings:** `Inter` (`--font-inter`)
  - Page Title (H1): `24px–30px` (`text-2xl sm:text-3xl`), `font-bold`, `tracking-tight`
  - Section Title (H2): `16px–20px` (`text-base` to `text-xl`), `font-bold`
  - Body Copy: `14px` (`text-sm`), `leading-relaxed`
  - Labels & Table Headers: `11px–12px`, `font-semibold`, `uppercase`, `tracking-wider`
- **Financial & Technical Data:** `JetBrains Mono` (`--font-jetbrains-mono`, `.font-mono-numeric`, `tabular-nums`) — used for ZMW currency figures, invoice/assignment/ticket references, dates, weights (`kg`), and phone numbers.
- **Editorial Emphasis (Sparing):** `Instrument Serif` italic (`--font-editorial`, `.font-editorial-italic`) — used on a single accent word in hero/workspace titles only.

---

## 3. Layout, Spacing & Sidebar Dimensions

- **Desktop Content Container:** `max-w-7xl` (`1280px`), horizontal padding `px-4 sm:px-6 lg:px-8`, vertical rhythm `space-y-6 py-8`.
- **Vertical Sidebar (`RoleNavBar`):** `264px` expanded (`w-[264px]`), `80px` collapsed (`w-20`), sticky full-height on `lg+`, slide-over `288px` drawer (`w-72 max-w-[85vw]`) on `< lg`.
- **Top Bar:** Sticky `backdrop-blur-md`, global customer search input, notifications link, and role-aware staff account dropdown.
- **Responsive Breakpoints:** Desktop `1440×900`, Laptop `1280×800`, Tablet `768×1024`, Mobile `390×844` (zero horizontal page overflow; tables scroll inside `.overflow-x-auto` card wrappers).

---

## 4. Core Component Styles (`src/components/ui/`)

- **Cards (`.eco-card`):** `#10291D` background, `1px solid #294536`, `16px` radius (`rounded-2xl` / `--radius-lg`), subtle elevation shadow, optional `-2px` hover lift (`.eco-card-interactive`).
- **Buttons:** Primary (`.eco-btn-primary`: `#20C769` fill, `#052012` dark ink text, `font-semibold`, subtle green glow) and Secondary (`.eco-btn-secondary`: `#163627` fill, `#294536` border, `#F5F7F5` text).
- **Form Controls (`.eco-input`):** `#071B12` fill, `1px solid #294536`, `#20C769` focus border + `3px` emerald focus ring.
- **Tables (`DataTable`):** `#0B2418` sticky header row, `11px` uppercase muted headers, `1px` row dividers, `#163627` row hover, skeleton pulse loading state, `EmptyState` fallback.
- **Status Badges (`StatusBadge`):** Pill radius, `14%` tinted background, `35%` semantic border, optional `6px` status dot (`success`, `warning`, `danger`, `info`, `neutral`).

---

## 5. Motion & Accessibility Standards

- **Motion:** Restrained `150ms–360ms` cubic-bezier transitions (`ecoFadeUp` entrance, `.eco-link-underline` hover reveal). Full `@media (prefers-reduced-motion: reduce)` override disables all animations/transitions.
- **Accessibility:** WCAG AA contrast on dark forest surfaces, semantic `<button>` / `<nav>` / `role="dialog"` / `role="alert"` landmarks, `Escape`-key dismissal on modals and dropdowns, explicit `aria-label` on icon-only controls, and verified **100/100 Lighthouse Accessibility**.
