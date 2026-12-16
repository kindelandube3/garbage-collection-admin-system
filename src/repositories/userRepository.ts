import { getSupabaseServerClient } from "@/lib/supabaseServer";
import type { UserRole } from "@/lib/auth/roles";

export interface StaffUserRecord {
  id: string;
  company_id: string;
  full_name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  is_active: boolean;
}

export async function findUserByEmail(
  email: string
): Promise<StaffUserRecord | null> {
  const supabase = getSupabaseServerClient();
  const normalizedEmail = email.trim().toLowerCase();

  const { data, error } = await supabase
    .from("users")
    .select("id, company_id, full_name, email, password_hash, role, is_active")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (error) {
    throw new Error(`Database error looking up user: ${error.message}`);
  }

  return (data as StaffUserRecord | null) ?? null;
}
