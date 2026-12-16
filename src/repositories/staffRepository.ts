import { getSupabaseServerClient } from "@/lib/supabaseServer";
import type { UserRole } from "@/lib/auth/roles";

export interface SafeStaffRecord {
  id: string;
  company_id: string;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export async function listStaff(companyId: string): Promise<SafeStaffRecord[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("users")
    .select(
      "id, company_id, full_name, email, role, is_active, created_at, updated_at"
    )
    .eq("company_id", companyId)
    .order("full_name", { ascending: true });

  if (error) throw new Error(`Failed to list staff: ${error.message}`);
  return (data as SafeStaffRecord[]) || [];
}

export async function createStaff(input: {
  company_id: string;
  full_name: string;
  email: string;
  password_hash: string;
  role: UserRole;
}): Promise<SafeStaffRecord> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("users")
    .insert({
      company_id: input.company_id,
      full_name: input.full_name.trim(),
      email: input.email.trim().toLowerCase(),
      password_hash: input.password_hash,
      role: input.role,
      is_active: true,
    })
    .select(
      "id, company_id, full_name, email, role, is_active, created_at, updated_at"
    )
    .single();

  if (error) throw new Error(`Failed to create staff user: ${error.message}`);
  return data as SafeStaffRecord;
}

export async function updateStaff(
  companyId: string,
  userId: string,
  input: { full_name?: string; role?: UserRole; is_active?: boolean }
): Promise<SafeStaffRecord> {
  const supabase = getSupabaseServerClient();
  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (input.full_name !== undefined) patch.full_name = input.full_name.trim();
  if (input.role !== undefined) patch.role = input.role;
  if (input.is_active !== undefined) patch.is_active = input.is_active;

  const { data, error } = await supabase
    .from("users")
    .update(patch)
    .eq("company_id", companyId)
    .eq("id", userId)
    .select(
      "id, company_id, full_name, email, role, is_active, created_at, updated_at"
    )
    .single();

  if (error) throw new Error(`Failed to update staff user: ${error.message}`);
  return data as SafeStaffRecord;
}
