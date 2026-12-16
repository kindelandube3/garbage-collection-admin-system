-- Migration 0003: Full EcoCollect Enterprise SaaS Platform Schema
-- Extends existing 0001/0002 schema without breaking or duplicating existing tables.
-- Safe to run multiple times (idempotent).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Extend companies with enterprise settings (regional, contact, business rules)
ALTER TABLE companies ALTER COLUMN currency SET DEFAULT 'ZMW';
ALTER TABLE companies ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE companies ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE companies ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE companies ADD COLUMN IF NOT EXISTS timezone TEXT NOT NULL DEFAULT 'Africa/Lusaka';
ALTER TABLE companies ADD COLUMN IF NOT EXISTS date_format TEXT NOT NULL DEFAULT 'YYYY-MM-DD';
ALTER TABLE companies ADD COLUMN IF NOT EXISTS weight_unit TEXT NOT NULL DEFAULT 'kg';

-- 2. Extend users.role to support all 6 enterprise roles
DO $$
DECLARE
  constraint_name TEXT;
BEGIN
  SELECT conname INTO constraint_name
  FROM pg_constraint
  WHERE conrelid = 'users'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) LIKE '%role%';
  IF constraint_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE users DROP CONSTRAINT %I', constraint_name);
  END IF;
  ALTER TABLE users
    ADD CONSTRAINT users_role_check CHECK (
      role IN ('admin', 'finance', 'operations', 'supervisor', 'support', 'fleet_manager')
    );
END $$;

-- 3. Extend customers with CRM categories & collection frequency
ALTER TABLE customers ADD COLUMN IF NOT EXISTS customer_ref TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'residential'
  CHECK (category IN ('residential', 'commercial', 'industrial', 'institutional'));
ALTER TABLE customers ADD COLUMN IF NOT EXISTS contact_person TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS collection_frequency TEXT NOT NULL DEFAULT 'weekly';

-- 4. Fleet: Vehicles (Garbage Trucks)
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  registration_number TEXT NOT NULL,
  vehicle_name TEXT NOT NULL,
  vehicle_type TEXT NOT NULL DEFAULT 'Compactor Truck',
  manufacturer TEXT,
  model TEXT,
  capacity_kg NUMERIC(12, 2) NOT NULL DEFAULT 5000 CHECK (capacity_kg > 0),
  status TEXT NOT NULL DEFAULT 'available'
    CHECK (status IN ('available', 'assigned', 'on_route', 'under_maintenance', 'out_of_service')),
  assigned_area_id UUID REFERENCES areas(id) ON DELETE SET NULL,
  mileage_km NUMERIC(12, 1) NOT NULL DEFAULT 0,
  insurance_expiry DATE,
  road_tax_expiry DATE,
  last_service_date DATE,
  next_service_date DATE,
  maintenance_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, registration_number)
);

-- 5. Fleet: Vehicle Maintenance & Fuel Log
CREATE TABLE IF NOT EXISTS vehicle_maintenance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  record_type TEXT NOT NULL CHECK (record_type IN ('service', 'repair', 'fuel', 'inspection')),
  description TEXT NOT NULL,
  cost NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (cost >= 0),
  fuel_litres NUMERIC(10, 2),
  mileage_km NUMERIC(12, 1),
  performed_at DATE NOT NULL DEFAULT CURRENT_DATE,
  next_due_date DATE,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Workforce: Drivers & Crew
CREATE TABLE IF NOT EXISTS drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  employee_number TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role_type TEXT NOT NULL DEFAULT 'driver' CHECK (role_type IN ('driver', 'crew')),
  phone TEXT NOT NULL,
  email TEXT,
  address TEXT,
  licence_number TEXT,
  licence_expiry DATE,
  status TEXT NOT NULL DEFAULT 'available'
    CHECK (status IN ('available', 'assigned', 'on_leave', 'inactive')),
  assigned_vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  assigned_area_id UUID REFERENCES areas(id) ON DELETE SET NULL,
  emergency_contact TEXT,
  start_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, employee_number)
);

-- 7. Collection Schedules
CREATE TABLE IF NOT EXISTS collection_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  area_id UUID NOT NULL REFERENCES areas(id) ON DELETE RESTRICT,
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
  collection_day TEXT NOT NULL CHECK (
    collection_day IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')
  ),
  recurrence TEXT NOT NULL DEFAULT 'weekly' CHECK (recurrence IN ('daily', 'weekly', 'biweekly', 'monthly')),
  start_time TEXT NOT NULL DEFAULT '07:00',
  estimated_duration_mins INTEGER NOT NULL DEFAULT 180 CHECK (estimated_duration_mins > 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Collection Assignments (Live Collection Tracking)
CREATE TABLE IF NOT EXISTS collection_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  reference_code TEXT NOT NULL,
  schedule_id UUID REFERENCES collection_schedules(id) ON DELETE SET NULL,
  area_id UUID NOT NULL REFERENCES areas(id) ON DELETE RESTRICT,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
  scheduled_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled', 'assigned', 'in_progress', 'completed', 'missed', 'cancelled')),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  waste_collected_kg NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (waste_collected_kg >= 0),
  notes TEXT,
  exception_reason TEXT,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, reference_code)
);

-- 9. Collection Requests
CREATE TABLE IF NOT EXISTS collection_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  reference_code TEXT NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  area_id UUID REFERENCES areas(id) ON DELETE SET NULL,
  address TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'extra_pickup'
    CHECK (category IN ('extra_pickup', 'bulk_waste', 'recycling', 'commercial_bin', 'missed_followup')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  requested_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'under_review', 'approved', 'assigned', 'in_progress', 'completed', 'rejected', 'cancelled')),
  assigned_driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
  assigned_vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  notes TEXT,
  cancellation_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, reference_code)
);

-- 10. Complaints & Feedback
CREATE TABLE IF NOT EXISTS complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  reference_code TEXT NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'missed_collection'
    CHECK (category IN ('missed_collection', 'billing_dispute', 'damaged_bin', 'driver_conduct', 'service_delay', 'other')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'acknowledged', 'investigating', 'resolved', 'closed')),
  assigned_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  investigation_notes TEXT,
  resolution_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, reference_code)
);

-- 11. Waste Categories & Disposal Facilities & Disposal Records
CREATE TABLE IF NOT EXISTS waste_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  is_hazardous BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, name)
);

CREATE TABLE IF NOT EXISTS disposal_facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  facility_type TEXT NOT NULL DEFAULT 'landfill'
    CHECK (facility_type IN ('landfill', 'recycling_center', 'composting', 'transfer_station', 'incineration')),
  location TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, name)
);

CREATE TABLE IF NOT EXISTS disposal_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  reference_code TEXT NOT NULL,
  assignment_id UUID REFERENCES collection_assignments(id) ON DELETE SET NULL,
  facility_id UUID NOT NULL REFERENCES disposal_facilities(id) ON DELETE RESTRICT,
  waste_category_id UUID NOT NULL REFERENCES waste_categories(id) ON DELETE RESTRICT,
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
  quantity_kg NUMERIC(12, 2) NOT NULL CHECK (quantity_kg > 0),
  disposal_method TEXT NOT NULL DEFAULT 'landfill',
  disposed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, reference_code)
);

-- 12. In-App Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (
    type IN (
      'upcoming_collection', 'missed_collection', 'new_request', 'new_complaint',
      'complaint_escalation', 'maintenance_due', 'licence_expiry', 'schedule_change',
      'operational_alert', 'staff_alert'
    )
  ),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link_href TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_vehicles_company ON vehicles(company_id, status);
CREATE INDEX IF NOT EXISTS idx_drivers_company ON drivers(company_id, status);
CREATE INDEX IF NOT EXISTS idx_schedules_company ON collection_schedules(company_id, collection_day);
CREATE INDEX IF NOT EXISTS idx_assignments_company_date ON collection_assignments(company_id, scheduled_date, status);
CREATE INDEX IF NOT EXISTS idx_requests_company_status ON collection_requests(company_id, status);
CREATE INDEX IF NOT EXISTS idx_complaints_company_status ON complaints(company_id, status);
CREATE INDEX IF NOT EXISTS idx_disposal_company_date ON disposal_records(company_id, disposed_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_company_read ON notifications(company_id, is_read, created_at DESC);

-- Enable RLS & grant server-side service_role access
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_maintenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE disposal_facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE disposal_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
