import { getSupabaseServerClient } from "@/lib/supabaseServer";

export const VALID_COLLECTION_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export type CollectionDay = (typeof VALID_COLLECTION_DAYS)[number];

export interface AreaRecord {
  id: string;
  company_id: string;
  name: string;
  collection_day: CollectionDay;
  created_at: string;
  updated_at: string;
  customer_count?: number;
}

export async function listAreas(companyId: string): Promise<AreaRecord[]> {
  const supabase = getSupabaseServerClient();
  const [areasResult, customersResult] = await Promise.all([
    supabase
      .from("areas")
      .select("id, company_id, name, collection_day, created_at, updated_at")
      .eq("company_id", companyId)
      .order("name", { ascending: true }),
    supabase
      .from("customers")
      .select("area_id")
      .eq("company_id", companyId)
      .eq("is_active", true),
  ]);

  if (areasResult.error) {
    throw new Error(`Failed to list areas: ${areasResult.error.message}`);
  }
  if (customersResult.error) {
    throw new Error(
      `Failed to count customers per area: ${customersResult.error.message}`
    );
  }

  const countByArea = new Map<string, number>();
  for (const row of customersResult.data || []) {
    const areaId = row.area_id as string;
    countByArea.set(areaId, (countByArea.get(areaId) || 0) + 1);
  }

  return ((areasResult.data as AreaRecord[]) || []).map((area) => ({
    ...area,
    customer_count: countByArea.get(area.id) || 0,
  }));
}

export async function findAreaById(
  companyId: string,
  areaId: string
): Promise<AreaRecord | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("areas")
    .select("id, company_id, name, collection_day, created_at, updated_at")
    .eq("company_id", companyId)
    .eq("id", areaId)
    .maybeSingle();

  if (error) throw new Error(`Failed to fetch area: ${error.message}`);
  return (data as AreaRecord | null) ?? null;
}

export async function createArea(
  companyId: string,
  input: { name: string; collection_day: CollectionDay }
): Promise<AreaRecord> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("areas")
    .insert({
      company_id: companyId,
      name: input.name.trim(),
      collection_day: input.collection_day,
    })
    .select("id, company_id, name, collection_day, created_at, updated_at")
    .single();

  if (error) throw new Error(`Failed to create area: ${error.message}`);
  return { ...(data as AreaRecord), customer_count: 0 };
}

export async function updateArea(
  companyId: string,
  areaId: string,
  input: { name?: string; collection_day?: CollectionDay }
): Promise<AreaRecord> {
  const supabase = getSupabaseServerClient();
  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.collection_day !== undefined) {
    patch.collection_day = input.collection_day;
  }

  const { data, error } = await supabase
    .from("areas")
    .update(patch)
    .eq("company_id", companyId)
    .eq("id", areaId)
    .select("id, company_id, name, collection_day, created_at, updated_at")
    .single();

  if (error) throw new Error(`Failed to update area: ${error.message}`);
  return data as AreaRecord;
}
