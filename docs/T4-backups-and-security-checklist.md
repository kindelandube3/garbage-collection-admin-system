# Task T4 — Backups & Basic Security Checklist

- **Product:** EcoCollect (*"Cleaner Cities. Smarter Collections."*)
- **Database Host:** Supabase PostgreSQL (managed)
- **Date:** 2026-12-16

---

## 1. Database Backup & Recovery Schedule

| Layer | Strategy | Frequency / Retention | Owner / Verification |
| --- | --- | --- | --- |
| **Managed PostgreSQL Backups (Supabase)** | Supabase automated daily backups (enabled in Project Settings → Database → Backups) | Daily snapshots (7 days on Pro / manual SQL dump on Free tier) | Admin checks backup status weekly |
| **Manual Pre-Migration SQL Export** | Export schema & table dumps via Supabase Dashboard or `pg_dump` before any schema migration or bulk billing change | Before every migration or production release | Developer / Admin |
| **Schema Version Control** | All DDL migrations stored in Git under `supabase/migrations/` (`0001_initial_schema.sql`, `0003_enterprise_saas_platform.sql`) | Every schema change via reviewed PR | Engineering |
| **Synthetic Staging Separation** | Development/staging uses an isolated Supabase project seeded only with synthetic data (`npm.cmd run seed` / `seed:enterprise`) | Always separated from production credentials | Admin |

### Restore Drill Procedure
1. Provision a clean temporary Supabase database (never restore directly over live production without a snapshot).
2. Replay `supabase/migrations/0001_initial_schema.sql` and `0003_enterprise_saas_platform.sql` (or restore the latest `pg_dump` backup).
3. Verify row counts on core tables (`companies`, `users`, `areas`, `plans`, `customers`, `bills`, `payments`, `messages`) and run `/api/health`.

---

## 2. Basic Security Verification Checklist

| Category | Check | Status | Implementation Evidence |
| --- | --- | --- | --- |
| **Passwords** | Passwords hashed with strong salted KDF (never plaintext) | **PASS** | `scrypt` with per-user random salt + timing-safe comparison (`src/lib/auth/password.ts`) |
| **Sessions** | Signed HTTP-only cookies, inaccessible to client JS | **PASS** | HMAC-SHA256 signed `gc_admin_session` cookie (`HttpOnly`, `SameSite=Lax`, `Secure` in production) |
| **Edge Middleware** | Unauthenticated requests blocked before page render | **PASS** | `src/middleware.ts` enforces login redirect and role-based route guards |
| **Server-Side API RBAC** | Every protected API route validates session + staff role server-side | **PASS** | `requireApiSession()` (`src/lib/auth/requireApiSession.ts`) returns `401` (unauthenticated) / `403` (wrong role) |
| **Tenant / Company Isolation** | `companyId` always taken from verified server session, never client payload | **PASS** | All repositories filter by `session.companyId`; Customer Portal (`/api/portal`) returns only the matched customer's own records |
| **Database Access Boundary** | Direct DB access kept strictly on the server | **PASS** | `src/lib/supabaseServer.ts` used only in server routes/repositories; RLS enabled on all 19 tables |
| **Secrets Hygiene** | Zero secrets committed in Git or bundled into browser JS | **PASS** | `.env.local` in `.gitignore`; `.env.example` has placeholders only; verified zero `SUPABASE_SERVICE_ROLE_KEY` or `AUTH_SECRET` in `.next/static/` |
| **Customer Personal Data** | Synthetic data only in dev/staging; WhatsApp opt-out (`STOP`) enforced | **PASS** | `+1555010xxxx` synthetic numbers; `WHATSAPP_MODE=mock` default; opted-out customers filtered in `messageService.ts` |
| **Financial Integrity** | Duplicate monthly bills and overpayments blocked server-side | **PASS** | Unique period guard + balance validation in `billService.ts` / `paymentService.ts` (covered by `npm.cmd test`) |

---

## 3. Sign-Off
- **Prepared by:** Intern (Kindelan Dube)
- **Supervisor Review:** *Pending final supervisor walkthrough (`T7`)*
