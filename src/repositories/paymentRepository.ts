import { getSupabaseServerClient } from "@/lib/supabaseServer";

export const VALID_PAYMENT_METHODS = ["cash", "mobile_money", "bank"] as const;
export type PaymentMethod = (typeof VALID_PAYMENT_METHODS)[number];

export interface PaymentRecord {
  id: string;
  company_id: string;
  bill_id: string;
  customer_id: string;
  amount: number;
  method: PaymentMethod;
  reference: string | null;
  paid_at: string;
  recorded_by_user_id: string | null;
  created_at: string;
  customer_name?: string;
  billing_month?: string;
  recorded_by_name?: string;
}

export async function listPayments(
  companyId: string,
  limit = 50
): Promise<PaymentRecord[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("payments")
    .select(
      "id, company_id, bill_id, customer_id, amount, method, reference, paid_at, recorded_by_user_id, created_at, customers(full_name), bills(billing_month), users(full_name)"
    )
    .eq("company_id", companyId)
    .order("paid_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`Failed to list payments: ${error.message}`);

  return (data || []).map((row) => {
    const customer = row.customers as unknown as { full_name?: string } | null;
    const bill = row.bills as unknown as { billing_month?: string } | null;
    const staff = row.users as unknown as { full_name?: string } | null;
    return {
      id: row.id as string,
      company_id: row.company_id as string,
      bill_id: row.bill_id as string,
      customer_id: row.customer_id as string,
      amount: Number(row.amount),
      method: row.method as PaymentMethod,
      reference: (row.reference as string | null) ?? null,
      paid_at: row.paid_at as string,
      recorded_by_user_id: (row.recorded_by_user_id as string | null) ?? null,
      created_at: row.created_at as string,
      customer_name: customer?.full_name || "",
      billing_month: bill?.billing_month || "",
      recorded_by_name: staff?.full_name || "",
    };
  });
}

export async function listCustomerPayments(
  companyId: string,
  customerId: string
): Promise<PaymentRecord[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("payments")
    .select(
      "id, company_id, bill_id, customer_id, amount, method, reference, paid_at, recorded_by_user_id, created_at, bills(billing_month)"
    )
    .eq("company_id", companyId)
    .eq("customer_id", customerId)
    .order("paid_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch customer payments: ${error.message}`);
  }
  return (data || []).map((row) => {
    const bill = row.bills as unknown as { billing_month?: string } | null;
    return {
      id: row.id as string,
      company_id: row.company_id as string,
      bill_id: row.bill_id as string,
      customer_id: row.customer_id as string,
      amount: Number(row.amount),
      method: row.method as PaymentMethod,
      reference: (row.reference as string | null) ?? null,
      paid_at: row.paid_at as string,
      recorded_by_user_id: (row.recorded_by_user_id as string | null) ?? null,
      created_at: row.created_at as string,
      billing_month: bill?.billing_month || "",
    };
  });
}

export async function createPaymentRecord(input: {
  company_id: string;
  bill_id: string;
  customer_id: string;
  amount: number;
  method: PaymentMethod;
  reference?: string | null;
  recorded_by_user_id: string;
}): Promise<PaymentRecord> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("payments")
    .insert({
      company_id: input.company_id,
      bill_id: input.bill_id,
      customer_id: input.customer_id,
      amount: Number(input.amount.toFixed(2)),
      method: input.method,
      reference: input.reference?.trim() || null,
      recorded_by_user_id: input.recorded_by_user_id,
    })
    .select(
      "id, company_id, bill_id, customer_id, amount, method, reference, paid_at, recorded_by_user_id, created_at"
    )
    .single();

  if (error) throw new Error(`Failed to record payment: ${error.message}`);
  return { ...(data as PaymentRecord), amount: Number(data.amount) };
}
