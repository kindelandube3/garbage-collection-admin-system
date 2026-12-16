import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import { editStaffAccount } from "@/services/adminService";
import { ValidationError } from "@/services/areaService";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession(request, ["admin"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      full_name?: string;
      role?: string;
      is_active?: boolean;
    };
    const staff = await editStaffAccount(
      auth.session.companyId,
      auth.session.userId,
      id,
      body
    );
    return NextResponse.json({ staff }, { status: 200 });
  } catch (error) {
    const status = error instanceof ValidationError ? 400 : 500;
    const message =
      error instanceof Error ? error.message : "Failed to update staff user";
    return NextResponse.json({ error: message }, { status });
  }
}
