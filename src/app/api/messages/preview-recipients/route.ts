import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import {
  type RecipientAudience,
  resolveRecipients,
} from "@/services/messageService";

export async function POST(request: NextRequest) {
  const auth = await requireApiSession(request, [
    "admin",
    "finance",
    "operations",
  ]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      audience?: RecipientAudience;
      customerId?: string;
      areaId?: string;
      billingMonth?: string;
    };

    const resolved = await resolveRecipients({
      companyId: auth.session.companyId,
      audience: body.audience || "all",
      customerId: body.customerId,
      areaId: body.areaId,
      billingMonth: body.billingMonth,
    });

    return NextResponse.json(
      {
        eligibleCount: resolved.eligible.length,
        skippedOptOut: resolved.skippedOptOut,
        totalMatched: resolved.totalMatched,
        sampleNames: resolved.eligible.slice(0, 5).map((r) => r.fullName),
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to preview recipients";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
