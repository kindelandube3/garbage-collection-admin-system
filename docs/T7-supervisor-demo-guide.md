# Task T7 — Final Supervisor Live Demo & Code Walkthrough Guide

Use this 5-minute script to walk both supervisors through **EcoCollect** and confidently explain the architecture and code choices.

---

## 1. 5-Minute Live Demo Script

1. **Design & Brand Presentation (30 sec)**
   - Show the public **Google Stitch V2** project (`https://stitch.google.com/projects/5158615246505304407`): point out the `DESIGN_SYSTEM` card, the 3 narrative overview/workflow/screen-guide cards, and all 16 exact application screens.
   - Open the running app homepage (`/`): highlight the Dark Forest theme (`#071B12`, `#0B2418`, `#10291D`, `#20C769`), `Inter` + `JetBrains Mono` typography, and Staff Sign In / Customer Portal entry points.

2. **Authentication & RBAC (45 sec)**
   - Sign in at `/login` as **Administrator** (`admin@greenroute.test`).
   - Explain: passwords are hashed with `scrypt`, sessions use an HMAC-SHA256 signed HTTP-only cookie (`gc_admin_session`), Edge middleware (`src/middleware.ts`) guards routes, and every API route calls `requireApiSession()` so roles and `companyId` are enforced server-side.

3. **Dashboard & Customers (`B1`–`B4`, `B10`) (60 sec)**
   - Open `/dashboard`: point out live Supabase KPIs (Active Customers, ZMW Billed, Collected, Outstanding).
   - Open `/customers`: demonstrate search, area filter, `STOP` opt-out badge, **Import CSV** validation, and click **Statement** on a customer to show the printable ledger (`B7`).

4. **Billing, Payments & Finance (`B5`, `B6`, `B8`, `B9`) (60 sec)**
   - Open `/bills`: explain duplicate-safe monthly bill runs, 5-day due list (`B9`), partial vs. full payment recording (`part_paid` → `paid`), and overpayment rejection.
   - Open `/finance`: show area/month filtering and **Export CSV**.

5. **WhatsApp Notices & Operations (`W3`–`W10`, `T3`) (60 sec)**
   - Open `/messages`: show the Recipient Picker with live count, the 4 notice templates, `STOP` opt-out exclusion, and the Delivery Status Log running in safe `mock` mode (zero real customers contacted).
   - Briefly show `/tracking` (unavailable-truck dispatch guard) and `/admin` (Audit Trail `T3` showing who created bills, recorded payments, and sent notices).

6. **Automated Tests & Code Quality (`T1`, `T4`) (30 sec)**
   - Run `npm.cmd test` in terminal to show all 6 unit tests passing in <100ms, and mention `.github/workflows/ci.yml` runs tests on pull requests.

---

## 2. Quick Answers to Common Supervisor Questions

- **"How is the codebase organized?"**
  Strict 4-layer separation: `src/app/` (Pages + API Route Handlers) → `src/services/` (business rules like billing maths, overpayment checks, opt-out filtering) → `src/repositories/` (Supabase queries scoped by `session.companyId`) → `src/lib/` (shared theme tokens, auth, formatters).
- **"Does the frontend talk directly to Supabase or WhatsApp?"**
  No. Every screen calls `/api/*` routes. `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET`, and WhatsApp keys live only in server environment variables (never in browser bundles or Git).
- **"How do you prevent double billing or overpayments?"**
  `billService` checks existing bills per `(company_id, customer_id, billing_month)` before inserting; `paymentService` computes remaining balance server-side and rejects zero, negative, or over-balance payments with HTTP `400` (verified by `tests/*.test.mjs`).
- **"How is WhatsApp tested safely without messaging real customers?"**
  `whatsappProvider.ts` abstracts the provider behind one interface: `WHATSAPP_MODE=mock` writes realistic delivery logs to Supabase locally, and `WHATSAPP_MODE=meta` switches cleanly to Meta's Cloud API sandbox using environment variables.
