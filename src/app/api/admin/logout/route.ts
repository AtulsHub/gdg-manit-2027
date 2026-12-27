import { NextResponse } from "next/server";
import { revokeAndClearAdminSession, verifySameOrigin } from "@/lib/admin-auth";

export async function POST() {
  const sameOrigin = await verifySameOrigin();
  if (!sameOrigin) {
    return NextResponse.json(
      { ok: false, error: "Invalid request origin." },
      { status: 403 },
    );
  }

  await revokeAndClearAdminSession();
  return NextResponse.json({ ok: true });
}
