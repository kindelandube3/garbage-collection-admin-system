import { getSupabaseServerClient } from "@/lib/supabaseServer";

export interface PlanRecord {
  id: string;
  company_id: string;
  name: string;
  monthly_rate: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  customer_count?: number;
}

export async function listPlans(companyId: string): Promise<PlanRecord[]> {
  const supabase = getSupabaseServerClient();
  const [plansResult, customersResult] = await Promise.all([
    supabase
      .from("plans")
      .select(
        "id, company_id, name, monthly_rate, is_active, created_at, updated_at"
      )
      .eq("company_id", companyId)
      .order("monthly_rate", { ascending: true }),
    supabase
      .from("customers")
      .select("plan_id")
      .eq("company_id", companyId)
      .eq("is_active", true),
  ]);

  if (plansResult.error) {
    throw new Error(`Failed to list plans: ${plansResult.error.message}`);
  }
  if (customersResult.error) {
    throw new Error(
      `Failed to count customers per plan: ${customersResult.error.message}`
    );
  }

  const countByPlan = new Map<string, number>();
  for (const row of customersResult.data || []) {
    const planId = row.plan_id as string;
    countByPlan.set(planId, (countByPlan.get(planId) || 0) + 1);
  }

  return (plansResult.data || []).map((row) => ({
    ...(row as PlanRecord),
    monthly_rate: Number(row.monthly_rate),
    customer_count: countByPlan.get(row.id as string) || 0,
  }));
}

export async function findPlanById(
  companyId: string,
  planId: string
): Promise<PlanRecord | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("plans")
    .select(
      "id, company_id, name, monthly_rate, is_active, created_at, updated_at"
    )
    .eq("company_id", companyId)
    .eq("id", planId)
    .maybeSingle();

  if (error) throw new Error(`Failed to fetch plan: ${error.message}`);
  if (!data) return null;
  return { ...(data as PlanRecord), monthly_rate: Number(data.monthly_rate) };
}

export async function createPlan(
  companyId: string,
  input: { name: string; monthly_rate: number; is_active?: boolean }
): Promise<PlanRecord> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("plans")
    .insert({
      company_id: companyId,
      name: input.name.trim(),
      monthly_rate: Number(input.monthly_rate.toFixed(2)),
      is_active: input.is_active ?? true,
    })
    .select(
      "id, company_id, name, monthly_rate, is_active, created_at, updated_at"
    )
    .single();

  if (error) throw new Error(`Failed to create plan: ${error.message}`);
  return {
    ...(data as PlanRecord),
    monthly_rate: Number(data.monthly_rate),
    customer_count: 0,
  };
}

export async function updatePlan(
  companyId: string,
  planId: string,
  input: { name?: string; monthly_rate?: number; is_active?: boolean }
): Promise<PlanRecord> {
  const supabase = getSupabaseServerClient();
  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.monthly_rate !== undefined) {
    patch.monthly_rate = Number(input.monthly_rate.toFixed(2));
  }
  if (input.is_active !== undefined) patch.is_active = input.is_active;

  const { data, error } = await supabase
    .from("plans")
    .update(patch)
    .eq("company_id", companyId)
    .eq("id", planId)
    .select(
      "id, company_id, name, monthly_rate, is_active, created_at, updated_at"
    )
    .single();

  if (error) throw new Error(`Failed to update plan: ${error.message}`);
  return { ...(data as PlanRecord), monthly_rate: Number(data.monthly_rate) };
}
