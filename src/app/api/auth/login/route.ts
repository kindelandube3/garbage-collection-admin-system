import { NextResponse } from "next/server";
import { authenticateStaff } from "@/services/authService";
import {
  SESSION_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
  signSessionToken,
} from "@/lib/auth/session";
import { STRINGS } from "@/lib/strings";

interface LoginRequestBody {
  email?: string;
  password?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LoginRequestBody;
    const email = typeof body.email === "string" ? body.email : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email.trim() || !password) {
      return NextResponse.json(
        { error: STRINGS.auth.missingCredentials },
        { status: 400 }
      );
    }

    const user = await authenticateStaff(email, password);
    if (!user) {
      return NextResponse.json(
        { error: STRINGS.auth.invalidCredentials },
        { status: 401 }
      );
    }

    const token = await signSessionToken({
      userId: user.id,
      companyId: user.companyId,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });

    const response = NextResponse.json({ user }, { status: 200 });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_DURATION_SECONDS,
    });

    return response;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : STRINGS.auth.serverError;
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
