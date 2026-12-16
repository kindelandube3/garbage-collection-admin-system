import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import { ValidationError } from "@/services/areaService";
import {
  type RecipientAudience,
  getMessageLog,
  queueTemplateMessages,
} from "@/services/messageService";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession(request, [
    "admin",
    "finance",
    "operations",
  ]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const sp = request.nextUrl.searchParams;
    const messages = await getMessageLog({
      companyId: auth.session.companyId,
      status: sp.get("status") || undefined,
      templateName: sp.get("templateName") || undefined,
      customerId: sp.get("customerId") || undefined,
    });
    const mode = process.env.WHATSAPP_MODE === "meta" ? "meta" : "mock";
    return NextResponse.json({ messages, providerMode: mode }, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load message log";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiSession(request, [
    "admin",
    "finance",
    "operations",
  ]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      templateName?: string;
      audience?: RecipientAudience;
      customerId?: string;
      areaId?: string;
      billingMonth?: string;
      scheduledFor?: string | null;
      newCollectionDate?: string;
      processImmediately?: boolean;
    };

    const result = await queueTemplateMessages({
      companyId: auth.session.companyId,
      userId: auth.session.userId,
      templateName: body.templateName || "",
      audience: body.audience || "all",
      customerId: body.customerId,
      areaId: body.areaId,
      billingMonth: body.billingMonth,
      scheduledFor: body.scheduledFor || null,
      newCollectionDate: body.newCollectionDate,
      processImmediately: body.processImmediately ?? !body.scheduledFor,
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const status = error instanceof ValidationError ? 400 : 500;
    const message =
      error instanceof Error ? error.message : "Failed to queue messages";
    return NextResponse.json({ error: message }, { status });
  }
}
