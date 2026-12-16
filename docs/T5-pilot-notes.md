# Task T5 — One-Area Pilot Notes

- **Pilot Area:** `Northside Estates` (Collection Day: Monday)
- **Dataset:** Real-looking synthetic records (`npm.cmd run seed` + `npm.cmd run seed:enterprise`, 50 customers across 3 areas, ~17 customers in `Northside Estates`)
- **Messaging Safety:** `WHATSAPP_MODE=mock` (zero real external messages sent)
- **Date:** 2026-12-16

---

## 1. Pilot Scope Tested
Simulated one full monthly operating cycle for **Northside Estates**:
1. Registered new customer and verified CSV bulk import with valid + invalid rows.
2. Scheduled Monday collection route (`Northside Residential Monday`), assigned truck `BAZ 4821` and driver `Kelvin Phiri`.
3. Dispatched collection, progressed `Scheduled → In Progress → Completed`, logged `850 kg` collected waste, and reconciled disposal at `Chunga Landfill`.
4. Executed monthly bill run (`2026-12`), re-ran bill run to verify duplicate protection, recorded partial and full ZMW payments, attempted overpayment, and printed a customer statement.
5. Tested 5-day due reminders, area collection notices, and verified opted-out (`STOP`) customers were skipped.
6. Checked Finance CSV export, Dashboard live KPIs, and Admin Audit Trail.

---

## 2. Bugs Found & Fixed During Pilot

| # | Issue Discovered | Root Cause | Fix Applied | Verification |
| --- | --- | --- | --- | --- |
| 1 | Vehicles marked `under_maintenance` could still be assigned to a new collection dispatch | Missing operational status check in dispatch creation | Added server-side unavailable-vehicle guard in `trackingService` rejecting `under_maintenance` / `out_of_service` trucks with HTTP `400` | **PASS** — `BAD 7742` (`under_maintenance`) blocked with `400` |
| 2 | Currency display mixed `USD` / `$` in brand preview vs. Zambian `ZMW` operations | Early S5 seed defaulted company currency to `USD` while UI targeted Zambia | Standardized currency formatting helper (`src/lib/format.ts`) and `/brand` preview to `ZMW` (and exposed currency setting in `/settings`) | **PASS** — Consistent `ZMW` display across dashboard, billing, finance, and portal |
| 3 | Accessibility warnings on topbar search input & notification placeholder | Missing `id`/`name` on search input and non-semantic `div` for notification button in `RoleNavBar.tsx` | Added proper `id`/`name` attributes and converted notification control into a semantic button | **PASS** — Verified in live browser QA |
| 4 | `next dev` crashed with `Cannot find module './611.js'` after running `next build` concurrently | Running `npm.cmd run build` overwrote `.next` while `next dev` was serving from `.next` | Documented clean restart rule (stop `next dev`, remove `.next`, restart) | **PASS** — Zero runtime errors after clean restart |
| 5 | Legacy Stitch V1 project showed `"Uploaded 'DESIGN.md'"` chat logs on mobile Android | V1 `/mcp` created legacy `PROJECT_DESIGN` project instead of `DESIGN_V2` Canvas | Migrated to Stitch V2 (`/mcp/v2`) project `5158615246505304407` with 16 native PNG `IMAGE` nodes + 3 `DOCUMENT` narrative cards + `DESIGN_SYSTEM` | **PASS** — Verified on Desktop, Mobile (390px), External Google Account, and Signed-Out viewer |

---

## 3. Pilot Conclusion
All core operational, billing, payment, notification, and reporting workflows for **Northside Estates** passed end-to-end with zero console errors and zero data-integrity regressions. Ready for supervisor review (`T7`).
