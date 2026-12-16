import { NextRequest, NextResponse } from "next/server";
import type { UserRole } from "@/lib/auth/roles";
import {
  SESSION_COOKIE_NAME,
  type SessionPayload,
  verifySessionToken,
} from "@/lib/auth/session";
import { STRINGS } from "@/lib/strings";

export type ApiSessionResult =
  | { session: SessionPayload; errorResponse?: never }
  | { session?: never; errorResponse: NextResponse };

/**
 * Server-side API route guard.
 * Verifies the signed HTTP-only session cookie and enforces allowed staff roles.
 * Always use `session.companyId` from the returned session to isolate tenant data.
 */
export async function requireApiSession(
  request: NextRequest,
  allowedRoles?: readonly UserRole[]
): Promise<ApiSessionResult> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { error: STRINGS.auth.unauthenticated },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return {
      errorResponse: NextResponse.json(
        { error: STRINGS.auth.unauthorizedBody },
        { status: 403 }
      ),
    };
  }

  return { session };
}
