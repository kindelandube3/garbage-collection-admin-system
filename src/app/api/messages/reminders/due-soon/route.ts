import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import { queueDueSoonReminders } from "@/services/messageService";

export async function POST(request: NextRequest) {
  const auth = await requireApiSession(request, ["admin", "finance"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const result = await queueDueSoonReminders(
      auth.session.companyId,
      auth.session.userId,
      true
    );
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to send due reminders";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
