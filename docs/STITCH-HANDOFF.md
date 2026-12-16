# Google Stitch Design Handoff — EcoCollect

## 1. Product Overview
**EcoCollect** (*"Cleaner Cities. Smarter Collections."*) is a multi-tenant waste management SaaS platform for municipalities and commercial collection operators in Zambia (`ZMW`). It connects collection operations, fleet & driver management, customer billing, waste disposal reconciliation, WhatsApp notifications, and a customer self-service portal.

---

## 2. Complete Grouped Sidebar Navigation
1. **Overview:** Dashboard (`/dashboard`)
2. **Collection Operations:** Collection Tracking (`/tracking`), Collection Schedules (`/schedules`), Collection Requests (`/requests`), Operating Areas (`/areas`)
3. **Fleet Management:** Garbage Trucks (`/fleet`), Drivers & Crew (`/drivers`)
4. **Customer Management:** Customers (`/customers`), Complaints & Feedback (`/complaints`)
5. **Waste Management:** Waste Disposal (`/disposal`)
6. **Finance & Billing:** Bills & Payments (`/bills`), Plans & Tariffs (`/plans`), Financial Reports (`/finance`)
7. **Insights:** Analytics & Reports (`/analytics`)
8. **Communication:** Notifications (`/notifications`), WhatsApp Notices (`/messages`)
9. **Configuration:** Settings (`/settings`), Staff & Permissions (`/admin`)

*Public & Self-Service Screens (Outside Sidebar):* Homepage (`/`), Staff Login (`/login`), Customer Self-Service Portal (`/portal`), Printable Customer Statement (`/customers/[id]/statement`), Access Restricted (`/unauthorized`), Internal Brand Sheet (`/brand`).

---

## 3. Key User Journeys to Prototype / Iterate in Stitch
- **Dispatch & Collection:** Schedule → Generate daily assignment → Start route → Record collected `kg` → Reconcile disposal weight at landfill/recycling facility.
- **Customer & Billing:** Register customer → Assign area & tariff → Run monthly bills → Record mobile money/cash/bank payment → Print customer statement → Export finance CSV.
- **Fleet & Workforce:** Log truck maintenance → Auto-block unavailable truck from dispatch → Alert expiring driver licences.
- **Resident Self-Service:** Customer looks up own account on `/portal` → Checks weekly pickup day & balance → Submits extra pickup request or missed-collection complaint.

---

## 4. Reusable Components & Visual Assets
- **Design System Spec:** [`DESIGN.md`](../DESIGN.md)
- **Tokens & Brand:** `src/lib/theme.ts`, `src/app/globals.css`, `src/components/BrandLogo.tsx`
- **UI Primitives (`src/components/ui/`):** `DataTable`, `StatCard`, `StatusBadge`, `PageHeader`, `Modal`, `FormField`, `EmptyState`, `ErrorBanner`, `Pagination`
- **Logo & Photography Assets:** `public/brand/logo.svg`, `public/brand/icon.svg`, `src/app/icon.svg`, `public/images/hero-collection-truck.jpg`, `public/images/login-operations-scene.jpg`
- **Captured Stitch Reference Screenshots (15 live screens):** Saved locally at `C:\Users\dybra\Desktop\EcoCollect-stitch-references\` (`01-homepage.png` through `15-mobile-drawer.png`).

---

## 5. Instructions for Continuing in Google Stitch
1. Create a new Stitch project named **EcoCollect Admin** and paste [`DESIGN.md`](../DESIGN.md) into Stitch's Design System / Instructions panel.
2. Upload the live screenshots from `C:\Users\dybra\Desktop\EcoCollect-stitch-references\` as visual baselines.
3. Use Stitch to explore visual refinements (e.g., richer charts, calendar views for `/schedules`, route detail drawers) while keeping our Dark Forest tokens (`#071B12`, `#0B2418`, `#10291D`, `#20C769`) and `Inter` + `JetBrains Mono` typography.
4. **Important:** Treat Stitch as the design collaboration canvas — apply approved layout improvements selectively into our existing Next.js `src/` components rather than overwriting the working Supabase-backed codebase.
