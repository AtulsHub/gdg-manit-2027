import { NextResponse } from "next/server";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  isAdminEnvConfigured,
  recordFailedLoginAttempt,
  setAdminSessionCookie,
  verifyAdminPassword,
  verifySameOrigin,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  const sameOrigin = await verifySameOrigin();
  if (!sameOrigin) {
    return NextResponse.json(
      { ok: false, error: "Invalid request origin. Please reload and try again." },
      { status: 403 },
    );
  }

  const env = isAdminEnvConfigured();
  if (!env.ready) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Server admin credentials are not fully configured. Set ADMIN_PASSWORD and SESSION_SECRET (min 16 chars) in environment variables.",
      },
      { status: 500 },
    );
  }

  const limit = await checkLoginRateLimit();
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many failed login attempts. Please try again in ${limit.retryAfterMinutes} minute${limit.retryAfterMinutes === 1 ? "" : "s"}.`,
      },
      { status: 429 },
    );
  }

  let body: { password?: unknown };
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 },
    );
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!password) {
    return NextResponse.json(
      { ok: false, error: "Please enter the admin password." },
      { status: 400 },
    );
  }

  if (!verifyAdminPassword(password)) {
    await recordFailedLoginAttempt();
    return NextResponse.json(
      { ok: false, error: "Incorrect password. Please try again." },
      { status: 401 },
    );
  }

  await clearLoginRateLimit();
  const ok = await setAdminSessionCookie();
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "Unable to create session. Please check server config." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
