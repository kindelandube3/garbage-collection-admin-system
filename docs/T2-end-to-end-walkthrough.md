# Task T2 — End-to-End Walkthrough & Demo Script

- **Product:** EcoCollect (*"Cleaner Cities. Smarter Collections."*)
- **Branch:** `feat/ecocollect-enterprise-platform`
- **Data Safety:** Uses synthetic development data only (`@greenroute.test` staff accounts, `+1555010xxxx` test numbers, `WHATSAPP_MODE=mock`). Zero real customers or live WhatsApp messages are ever touched.

---

## Prerequisites

1. Ensure `.env.local` contains `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET`, and `WHATSAPP_MODE=mock`.
2. Ensure the database is seeded with synthetic records:
   ```powershell
   npm.cmd run seed
   npm.cmd run seed:enterprise
   ```
3. Start the local server:
   ```powershell
   npm.cmd run dev
   ```
4. Open `http://localhost:3000` (or `http://localhost:3001` if port 3000 is occupied).

---

## Step-by-Step End-to-End Test Script

### Step 1 — Staff Sign-In & Role-Based Access (`S4`)
1. Open `/login` and sign in with the seeded **Administrator** account (`admin@greenroute.test`).
2. **Expected:** Redirects to `/dashboard`; sidebar displays all operational, fleet, customer, finance, communication, and admin sections.
3. **RBAC check:** Sign out and sign in as **Operations** (`ops@greenroute.test`) → confirm `/admin` and `/bills` redirect to `/unauthorized` and API calls return `403`. Sign back in as **Administrator**.

### Step 2 — Verify Areas & Tariff Plans (`B1`, `B4`)
1. Open `/areas` → confirm 3 seeded areas (`Northside Estates` Monday, `Central Market` Wednesday, `Riverside Heights` Friday) with active customer counts.
2. Open `/plans` → confirm `Household` (`ZMW 150.00/mo`) and `Business` (`ZMW 450.00/mo`) rates.

### Step 3 — Import Customers via CSV with Validation (`B2`, `B3`)
1. Open `/customers` and click **Import CSV**.
2. Paste a synthetic CSV batch containing 2 valid rows and 1 intentionally invalid phone number row:
   ```csv
   name,whatsapp_number,area,address,plan
   Demo Household One,+15550109901,Northside Estates,101 Demo Lane,Household
   Demo Business One,+15550109902,Central Market,202 Market Rd,Business
   Invalid Row Test,not-a-phone,Northside Estates,Bad Row,Household
   ```
3. Click **Import**.
4. **Expected:** Valid rows are inserted; the invalid row is rejected and reported in the bad-rows summary without failing the valid rows. Search for `Demo Household One` to confirm it appears in the table.

### Step 4 — Run Monthly Bills & Verify Duplicate Protection (`B5`, `B9`)
1. Open `/bills` and click **+ Run Monthly Bills** for the current billing period (e.g. `2026-12`).
2. **Expected:** Bills are created for all active customers with amounts read from `/plans` and due dates set.
3. Click **+ Run Monthly Bills** a **second time** for the same period.
4. **Expected:** `created = 0` — duplicate bills for the same customer and period are blocked.
5. Check the **Due in Next 5 Days** KPI/filter (`B9`) to confirm upcoming unpaid bills are surfaced for reminders.

### Step 5 — Send WhatsApp Notices in Safe Mock Mode (`W3`–`W10`)
1. From `/bills`, click **Notify Bills Ready** (`W5`) or open `/messages`.
2. In `/messages`, use the **Recipient Picker** (`W4`) to select an area or unpaid customers and verify the live recipient count excludes opted-out (`STOP`) customers (`W10`).
3. Send a test notice (`Bills Ready`, `5-Day Reminder`, `Collection Coming`, or `Missed/Delayed Collection`).
4. **Expected:** Messages are queued and processed in safe `mock` mode; `/messages` Delivery Log (`W9`) shows `sent` / `delivered` status per customer without contacting any real phone number.

### Step 6 — Record Partial & Full Payments + Overpayment Guard (`B6`, `B7`)
1. On `/bills`, locate a bill for `Demo Household One` (`ZMW 150.00`) and click **Record Payment**.
2. Record a **partial payment** of `ZMW 50.00` (method: `mobile_money`).
   - **Expected:** Bill status updates to **`Part Paid`**, paid = `ZMW 50.00`, balance = `ZMW 100.00`.
3. Attempt to record an **overpayment** of `ZMW 200.00` against the remaining `ZMW 100.00` balance.
   - **Expected:** Rejected with HTTP `400` validation error; balance remains `ZMW 100.00`.
4. Record the remaining `ZMW 100.00` (method: `cash` or `bank`).
   - **Expected:** Bill status updates to **`Paid`**, balance = `ZMW 0.00`.
5. Open `/customers` → click **Statement** on `Demo Household One` (`/customers/[id]/statement`) → verify bills, payments, and running balance appear cleanly and **Print Statement** works.

### Step 7 — Finance Report, Dashboard & Audit Trail (`B8`, `B10`, `T3`)
1. Open `/finance` → filter by Area (`Northside Estates`) and Month → confirm Paid, Part Paid, Unpaid, and Overdue totals match, and click **Export CSV**.
2. Open `/dashboard` → verify live KPI cards (Active Customers, Billed, Collected, Outstanding) reflect the recorded payment immediately.
3. Open `/admin` → confirm the **Audit Trail** (`T3`) lists who created bills, recorded payments, and sent notices.

---

## Automated Verification Result (Recorded)
- **Automated unit tests (`npm.cmd test`):** 6 / 6 PASS (`part_paid`, `paid`, overpayment block, zero/negative block, 5-day UTC reminder window, `STOP` opt-out filter).
- **End-to-end API workflows (`A`–`J`):** 10 / 10 PASS (recorded in [`docs/FINAL_DELIVERY_REPORT.md`](FINAL_DELIVERY_REPORT.md)).
