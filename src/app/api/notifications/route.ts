import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import {
  listNotifications,
  markNotificationRead,
} from "@/repositories/enterpriseRepository";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession(request);
  if (auth.errorResponse) return auth.errorResponse;
  try {
    const notifications = await listNotifications(auth.session.companyId);
    return NextResponse.json({ notifications }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load notifications",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiSession(request);
  if (auth.errorResponse) return auth.errorResponse;
  try {
    const body = (await request.json()) as { id?: string };
    await markNotificationRead(auth.session.companyId, body.id);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update notifications",
      },
      { status: 400 }
    );
  }
}
