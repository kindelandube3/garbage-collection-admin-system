# Garbage Collection Admin System

An admin-only Next.js web application for tracking garbage collection customers, monthly billing, recorded payments, and WhatsApp notifications.

## Tech Stack

- **Framework:** Next.js (App Router) + React + TypeScript
- **Styling:** Tailwind CSS + CSS theme tokens (`src/app/globals.css`)
- **API Layer:** Next.js Route Handlers (`src/app/api/`)

## Project Structure

```text
src/
├── app/            # Next.js pages and backend API routes (/api/*)
├── components/     # Reusable UI components
├── services/       # Business logic layer (separate from HTTP/UI)
├── repositories/   # Data access layer (all DB access stays behind API routes)
└── lib/            # Shared constants and display strings
```

## Getting Started

### 1. Prerequisites
- Node.js 20+ and npm

### 2. Environment Variables
Copy `.env.example` to `.env.local` and fill in values as needed for each phase:

```bash
cp .env.example .env.local
```

> **Security note:** Never commit `.env` or `.env.local`. Only placeholder variable names belong in `.env.example`.

### 3. Install Dependencies
```bash
npm install
```

*(On Windows PowerShell, if `npm.ps1` is blocked by execution policy, use `npm.cmd install` and `npm.cmd run dev`.)*

### 4. Run Locally (One Command)
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
You can also test the starter backend API directly at [http://localhost:3000/api/health](http://localhost:3000/api/health).

## Database Setup (Supabase)

- **Schema diagram & table docs:** [`docs/database-schema.md`](docs/database-schema.md)
- **Initial migration:** [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql)

To apply the first migration in Supabase:
1. Create a project in [Supabase](https://supabase.com/).
2. Copy your **Project URL** and **Service Role Key** (Settings → API) into `.env.local` as `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
3. Open **SQL Editor** in Supabase, paste the contents of `supabase/migrations/0001_initial_schema.sql`, and click **Run**.
4. Open **Table Editor** to verify all 8 tables (`companies`, `users`, `areas`, `plans`, `customers`, `bills`, `payments`, `messages`) were created.

### Load Synthetic Seed Data (Task S5)

Run one command to load 1 fake company, 3 staff accounts (`admin`, `finance`, `operations`), 3 areas, 2 billing plans, and 50 synthetic customers:

```bash
npm run seed
```

*(On Windows PowerShell, use `npm.cmd run seed`. The script is safe to re-run and will not create duplicate records.)*

## Available Scripts

- `npm run dev` — Start the local development server
- `npm run build` — Create a production build
- `npm run start` — Run the production build locally
- `npm run lint` — Run ESLint checks

## Git Workflow

- One branch per task ID (for example: `S2-scaffold-nextjs`)
- Clear commit messages tied to the task ID
- Every change goes through a Pull Request into `main`
