import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import { processMessageQueue } from "@/services/messageService";

export async function POST(request: NextRequest) {
  const auth = await requireApiSession(request, [
    "admin",
    "finance",
    "operations",
  ]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const result = await processMessageQueue(auth.session.companyId);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to process queue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
