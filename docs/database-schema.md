# Database Schema (Task S3)

This document describes the PostgreSQL database schema hosted on **Supabase** for the Garbage Collection Admin System.

The SQL migration is located at [`supabase/migrations/0001_initial_schema.sql`](../supabase/migrations/0001_initial_schema.sql).

## Entity-Relationship Diagram

```mermaid
erDiagram
    companies ||--o{ users : employs
    companies ||--o{ areas : serves
    companies ||--o{ plans : offers
    companies ||--o{ customers : has
    companies ||--o{ bills : issues
    companies ||--o{ payments : receives
    companies ||--o{ messages : sends

    areas ||--o{ customers : groups
    plans ||--o{ customers : prices
    customers ||--o{ bills : receives
    customers ||--o{ payments : makes
    customers ||--o{ messages : receives

    bills ||--o{ payments : settled_by
    bills ||--o{ messages : referenced_by

    users ||--o{ bills : creates
    users ||--o{ payments : records
    users ||--o{ messages : triggers

    companies {
        uuid id PK
        text name
        text currency
        timestamptz created_at
        timestamptz updated_at
    }

    users {
        uuid id PK
        uuid company_id FK
        text full_name
        text email UK
        text password_hash
        text role
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    areas {
        uuid id PK
        uuid company_id FK
        text name
        text collection_day
        timestamptz created_at
        timestamptz updated_at
    }

    plans {
        uuid id PK
        uuid company_id FK
        text name
        numeric monthly_rate
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    customers {
        uuid id PK
        uuid company_id FK
        uuid area_id FK
        uuid plan_id FK
        text full_name
        text whatsapp_number
        text address
        boolean is_active
        boolean whatsapp_opt_out
        timestamptz created_at
        timestamptz updated_at
    }

    bills {
        uuid id PK
        uuid company_id FK
        uuid customer_id FK
        text billing_month
        numeric amount_due
        numeric amount_paid
        date due_date
        text status
        uuid created_by_user_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    payments {
        uuid id PK
        uuid company_id FK
        uuid bill_id FK
        uuid customer_id FK
        numeric amount
        text method
        text reference
        timestamptz paid_at
        uuid recorded_by_user_id FK
        timestamptz created_at
    }

    messages {
        uuid id PK
        uuid company_id FK
        uuid customer_id FK
        uuid bill_id FK
        text template_name
        text recipient_number
        jsonb payload_json
        text status
        integer retry_count
        timestamptz scheduled_for
        timestamptz sent_at
        text provider_message_id
        text error_message
        uuid created_by_user_id FK
        timestamptz created_at
        timestamptz updated_at
    }
```

## Table Breakdown

| Table | Purpose | Key Rules / Constraints |
| --- | --- | --- |
| `companies` | Top-level tenant record so company data stays cleanly separated. | Primary key `id` (UUID). |
| `users` | Staff accounts with role-based access. | `email` is unique; `role` must be `admin`, `finance`, or `operations`. |
| `areas` | Collection routes/areas and their usual pickup day. | `(company_id, name)` is unique; `collection_day` is Monday–Sunday. |
| `plans` | Billing tiers (e.g., Household, Business) and monthly rates. | `(company_id, name)` is unique; `monthly_rate >= 0` stored as `NUMERIC(12,2)`. |
| `customers` | Households and businesses receiving garbage collection. | Links to `area_id` and `plan_id`; tracks `is_active` and `whatsapp_opt_out` (for STOP replies). |
| `bills` | Monthly bills generated for active customers. | `(customer_id, billing_month)` is unique to prevent double-billing; `status` is `unpaid`, `part_paid`, or `paid`. |
| `payments` | Staff-recorded payments against a bill. | `amount > 0`; `method` is `cash`, `mobile_money`, or `bank`; tracks `recorded_by_user_id`. |
| `messages` | Outbound WhatsApp queue and delivery log. | Tracks `template_name`, `status` (`queued`, `sent`, `delivered`, `read`, `failed`), `retry_count`, and `scheduled_for`. |

## Key Design Choices

1. **Exact money math (`NUMERIC(12,2)`):** Avoids floating-point rounding errors on bills, part payments, and balances.
2. **Duplicate-bill protection:** `UNIQUE (customer_id, billing_month)` guarantees running a monthly bill run twice will never create duplicate bills for the same customer.
3. **Database access strictly behind API routes:** Row Level Security (RLS) is enabled on all tables with no public browser policies. Only the Next.js server (`src/lib/supabaseServer.ts`) connects using `SUPABASE_SERVICE_ROLE_KEY`.
4. **History protection (`ON DELETE RESTRICT`):** Customers, areas, plans, and bills with linked financial records cannot be accidentally deleted; instead, customers and plans are marked `is_active = false`.
