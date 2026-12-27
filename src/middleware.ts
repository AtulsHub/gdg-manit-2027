import { NextResponse, type NextRequest } from "next/server";

const ADMIN_COOKIE_NAME = "gdg_admin_session";

/**
 * Edge-compatible HMAC-SHA256 verification for middleware route gating.
 * Server Components & Server Actions also perform full verification + revocation checks.
 */
async function verifyEdgeSessionToken(
  token: string | undefined,
): Promise<boolean> {
  const secret = process.env.SESSION_SECRET;
  const pwd = process.env.ADMIN_PASSWORD;
  if (!token || !secret || secret.length < 16 || !pwd) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expiresAtStr, jti, signature] = parts;
  if (!expiresAtStr || !jti || !signature) return false;

  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sigBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`${expiresAtStr}.${jti}`),
  );
  const expectedHex = Array.from(new Uint8Array(sigBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  if (signature.length !== expectedHex.length) return false;
  let diff = 0;
  for (let i = 0; i < signature.length; i++) {
    diff |= signature.charCodeAt(i) ^ expectedHex.charCodeAt(i);
  }
  return diff === 0;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const isValid = await verifyEdgeSessionToken(token);

  if (pathname === "/admin/login") {
    if (isValid) {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
    return NextResponse.next();
  }

  if (!isValid) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
