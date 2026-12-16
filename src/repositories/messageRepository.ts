import { getSupabaseServerClient } from "@/lib/supabaseServer";

export const VALID_TEMPLATES = [
  "hello_world",
  "bills_ready",
  "bill_due_5_days",
  "collection_coming",
  "missed_pickup",
] as const;

export type MessageTemplate = (typeof VALID_TEMPLATES)[number];
export type MessageStatus =
  | "queued"
  | "sent"
  | "delivered"
  | "read"
  | "failed";

export interface MessageRecord {
  id: string;
  company_id: string;
  customer_id: string;
  bill_id: string | null;
  template_name: MessageTemplate;
  recipient_number: string;
  payload_json: Record<string, unknown>;
  status: MessageStatus;
  retry_count: number;
  scheduled_for: string | null;
  sent_at: string | null;
  provider_message_id: string | null;
  error_message: string | null;
  created_by_user_id: string | null;
  created_at: string;
  updated_at: string;
  customer_name?: string;
}

export async function listMessages(params: {
  companyId: string;
  status?: string;
  templateName?: string;
  customerId?: string;
  limit?: number;
}): Promise<MessageRecord[]> {
  const supabase = getSupabaseServerClient();
  let query = supabase
    .from("messages")
    .select(
      "id, company_id, customer_id, bill_id, template_name, recipient_number, payload_json, status, retry_count, scheduled_for, sent_at, provider_message_id, error_message, created_by_user_id, created_at, updated_at, customers(full_name)"
    )
    .eq("company_id", params.companyId)
    .order("created_at", { ascending: false })
    .limit(params.limit || 100);

  if (params.status && params.status !== "all") {
    query = query.eq("status", params.status);
  }
  if (params.templateName && params.templateName !== "all") {
    query = query.eq("template_name", params.templateName);
  }
  if (params.customerId) {
    query = query.eq("customer_id", params.customerId);
  }

  const { data, error } = await query;
  if (error) throw new Error(`Failed to list messages: ${error.message}`);

  return (data || []).map((row) => {
    const customer = row.customers as unknown as { full_name?: string } | null;
    return {
      id: row.id as string,
      company_id: row.company_id as string,
      customer_id: row.customer_id as string,
      bill_id: (row.bill_id as string | null) ?? null,
      template_name: row.template_name as MessageTemplate,
      recipient_number: row.recipient_number as string,
      payload_json: (row.payload_json as Record<string, unknown>) || {},
      status: row.status as MessageStatus,
      retry_count: Number(row.retry_count || 0),
      scheduled_for: (row.scheduled_for as string | null) ?? null,
      sent_at: (row.sent_at as string | null) ?? null,
      provider_message_id: (row.provider_message_id as string | null) ?? null,
      error_message: (row.error_message as string | null) ?? null,
      created_by_user_id: (row.created_by_user_id as string | null) ?? null,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
      customer_name: customer?.full_name || "",
    };
  });
}

export async function enqueueMessages(
  rows: Array<{
    company_id: string;
    customer_id: string;
    bill_id?: string | null;
    template_name: MessageTemplate;
    recipient_number: string;
    payload_json: Record<string, unknown>;
    scheduled_for?: string | null;
    created_by_user_id: string;
  }>
): Promise<MessageRecord[]> {
  if (rows.length === 0) return [];
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("messages")
    .insert(
      rows.map((r) => ({
        company_id: r.company_id,
        customer_id: r.customer_id,
        bill_id: r.bill_id ?? null,
        template_name: r.template_name,
        recipient_number: r.recipient_number,
        payload_json: r.payload_json,
        status: "queued",
        retry_count: 0,
        scheduled_for: r.scheduled_for ?? null,
        created_by_user_id: r.created_by_user_id,
      }))
    )
    .select(
      "id, company_id, customer_id, bill_id, template_name, recipient_number, payload_json, status, retry_count, scheduled_for, sent_at, provider_message_id, error_message, created_by_user_id, created_at, updated_at"
    );

  if (error) throw new Error(`Failed to queue messages: ${error.message}`);
  return (data as MessageRecord[]) || [];
}

export async function listQueuedOrRetryableMessages(
  companyId: string,
  maxRetries = 3,
  limit = 25
): Promise<MessageRecord[]> {
  const supabase = getSupabaseServerClient();
  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from("messages")
    .select(
      "id, company_id, customer_id, bill_id, template_name, recipient_number, payload_json, status, retry_count, scheduled_for, sent_at, provider_message_id, error_message, created_by_user_id, created_at, updated_at"
    )
    .eq("company_id", companyId)
    .in("status", ["queued", "failed"])
    .lt("retry_count", maxRetries)
    .or(`scheduled_for.is.null,scheduled_for.lte.${nowIso}`)
    .order("created_at", { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch queued messages: ${error.message}`);
  }
  return (data as MessageRecord[]) || [];
}

export async function updateMessageDelivery(
  companyId: string,
  messageId: string,
  patch: {
    status: MessageStatus;
    retry_count: number;
    sent_at?: string | null;
    provider_message_id?: string | null;
    error_message?: string | null;
  }
): Promise<void> {
  const supabase = getSupabaseServerClient();
  const { error } = await supabase
    .from("messages")
    .update({
      ...patch,
      updated_at: new Date().toISOString(),
    })
    .eq("company_id", companyId)
    .eq("id", messageId);

  if (error) {
    throw new Error(`Failed to update message delivery: ${error.message}`);
  }
}
