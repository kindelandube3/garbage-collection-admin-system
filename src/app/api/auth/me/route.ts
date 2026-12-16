import { NextRequest, NextResponse } from "next/server";
import { getNavItemsForRole } from "@/lib/auth/roles";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";
import { STRINGS } from "@/lib/strings";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    return NextResponse.json(
      { error: STRINGS.auth.unauthenticated },
      { status: 401 }
    );
  }

  return NextResponse.json(
    {
      user: {
        id: session.userId,
        companyId: session.companyId,
        fullName: session.fullName,
        email: session.email,
        role: session.role,
      },
      navItems: getNavItemsForRole(session.role),
    },
    { status: 200 }
  );
}
