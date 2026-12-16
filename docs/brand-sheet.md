# EcoCollect — One-Page Brand Sheet (Task S6)

## 1. Brand Identity
- **Product Name:** **EcoCollect** *(Admin System: EcoCollect Admin)*
- **Tagline:** *"Cleaner Cities. Smarter Collections."*
- **Positioning:** A confident, modern waste-collection operations and billing administration platform built for municipal and private collection teams.

## 2. Logo System
- **Symbol Concept:** An original geometric emblem combining a directional collection-route container outline with an environmental leaf inside — communicating organised municipal pickups and environmental stewardship without relying on a generic recycling icon.
- **Asset Files:**
  - Full horizontal wordmark: [`public/brand/logo.svg`](../public/brand/logo.svg)
  - Square app icon: [`public/brand/icon.svg`](../public/brand/icon.svg)
  - Browser favicon: [`src/app/icon.svg`](../src/app/icon.svg)
  - Reusable React component: [`src/components/BrandLogo.tsx`](../src/components/BrandLogo.tsx) (`variant="full" | "compact" | "icon"`, `tone="dark" | "light"`)
- **Clear Space & Usage:** Maintain padding equal to at least half the icon height around the mark. Do not distort, recolour outside brand tokens, or place low-contrast versions on busy photography without a dark forest overlay.

## 3. Colour Palette (Dark Forest Design System)

| Role | Token | Hex | Usage |
| --- | --- | --- | --- |
| Main Background | `--color-bg` | `#071B12` | Primary application canvas |
| Sidebar Forest | `--color-sidebar` | `#0B2418` | Vertical navigation rail |
| Primary Surface | `--color-surface` | `#10291D` | Cards, panels, and data tables |
| Elevated Surface | `--color-surface-elevated` | `#163627` | Inputs, dropdowns, hover surfaces |
| Primary Green | `--color-primary` | `#20C769` | Primary CTA buttons & active nav highlight |
| Deep Green | `--color-primary-deep` | `#14532D` | Subtle brand fills & photographic overlays |
| Soft Green | `--color-primary-soft` | `#A7F3C4` | Positive indicators & light accents |
| Main Text | `--color-text` | `#F5F7F5` | Headings and primary copy |
| Secondary Text | `--color-text-muted` | `#A6B5AA` | Labels, captions, table headers |
| Borders | `--color-border` | `#294536` | Card outlines and table dividers |
| Warning Amber | `--color-warning` | `#E9A23B` | Due-in-5-days reminders & part-paid bills |
| Error Red | `--color-danger` | `#EF6464` | Overdue bills & failed WhatsApp deliveries |
| Information Blue | `--color-info` | `#60A5FA` | Scheduled notices & neutral informational badges |

**Glow & Contrast Rule:** Use green glow sparingly (only on the active sidebar item, primary CTA buttons, and keyboard focus rings). Never apply glow to every card or data row.

## 4. Typography
- **Interface & Headings:** **Inter** (`next/font/google`, `--font-inter`) — crisp, neutral, legible across dashboards, tables, and forms.
- **Financial & Numeric Data:** **JetBrains Mono** (`next/font/google`, `--font-jetbrains-mono`, `tabular-nums`) — reserved for currency totals, balances, invoice numbers, payment references, and WhatsApp numbers.

## 5. Photography Direction
- Authentic commercial photography of modern green waste collection trucks, clean tree-lined urban boulevards, and sustainable municipal operations:
  - Hero banner: [`public/images/hero-collection-truck.jpg`](../public/images/hero-collection-truck.jpg)
  - Login visual panel: [`public/images/login-operations-scene.jpg`](../public/images/login-operations-scene.jpg)
- Always apply a dark forest-green gradient scrim over photography behind text to guarantee WCAG-compliant contrast.

## 6. Live Preview
Inspect every token, logo variant, typography specimen, component state, and responsive layout live at **`/brand`** (`src/app/brand/page.tsx`).
