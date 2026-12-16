-- Migration 0002: Enterprise constraints, ZMW default, invoice numbers, and audit trail
-- Apply in Supabase SQL Editor when upgrading from 0001_initial_schema.sql.

-- 1. Set default company currency to ZMW for new companies
ALTER TABLE companies ALTER COLUMN currency SET DEFAULT 'ZMW';

-- 2. Prevent overpayment at database level
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_bills_amount_paid_lte_due'
  ) THEN
    ALTER TABLE bills
      ADD CONSTRAINT chk_bills_amount_paid_lte_due CHECK (amount_paid <= amount_due);
  END IF;
END $$;

-- 3. Optional human-readable invoice number on bills
ALTER TABLE bills ADD COLUMN IF NOT EXISTS invoice_number TEXT;

-- 4. Batch grouping & provider mode on messages
ALTER TABLE messages ADD COLUMN IF NOT EXISTS send_batch_id UUID;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS provider_mode TEXT NOT NULL DEFAULT 'mock'
  CHECK (provider_mode IN ('mock', 'meta'));

-- 5. Audit trail table (Task T3)
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_company_created
  ON audit_logs(company_id, created_at DESC);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON TABLE audit_logs TO service_role;
