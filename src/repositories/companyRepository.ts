import { getSupabaseServerClient } from "@/lib/supabaseServer";

export interface CompanyRecord {
  id: string;
  name: string;
  currency: string;
  created_at: string;
  updated_at: string;
}

export async function getCompanyById(
  companyId: string
): Promise<CompanyRecord | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("companies")
    .select("id, name, currency, created_at, updated_at")
    .eq("id", companyId)
    .maybeSingle();

  if (error) throw new Error(`Failed to fetch company: ${error.message}`);
  return (data as CompanyRecord | null) ?? null;
}

export async function updateCompany(
  companyId: string,
  input: { name?: string; currency?: string }
): Promise<CompanyRecord> {
  const supabase = getSupabaseServerClient();
  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.currency !== undefined) {
    patch.currency = input.currency.trim().toUpperCase();
  }

  const { data, error } = await supabase
    .from("companies")
    .update(patch)
    .eq("id", companyId)
    .select("id, name, currency, created_at, updated_at")
    .single();

  if (error) throw new Error(`Failed to update company: ${error.message}`);
  return data as CompanyRecord;
}
