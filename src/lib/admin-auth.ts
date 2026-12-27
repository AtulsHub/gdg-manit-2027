import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "gdg_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours

function getAdminPassword(): string | null {
  const pwd = process.env.ADMIN_PASSWORD;
  return pwd && pwd.length > 0 ? pwd : null;
}

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (secret && secret.length >= 16) return secret;
  // Deterministic fallback derived from server-only password if no separate secret is set.
  const pwd = getAdminPassword() ?? "";
  return crypto.createHash("sha256").update(`gdg-admin:${pwd}`).digest("hex");
}

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function isAdminPasswordConfigured(): boolean {
  return Boolean(getAdminPassword());
}

/**
 * Constant-time password verification against process.env.ADMIN_PASSWORD.
 */
export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword();
  if (!expected || !candidate) return false;
  return crypto.timingSafeEqual(sha256(candidate), sha256(expected));
}

function signPayload(payload: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload, "utf8")
    .digest("hex");
}

export function createSessionToken(): { token: string; maxAge: number } {
  const expiresAt = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `${expiresAt}.${nonce}`;
  const signature = signPayload(payload);
  return {
    token: `${payload}.${signature}`,
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !isAdminPasswordConfigured()) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expiresAtStr, nonce, signature] = parts;
  if (!expiresAtStr || !nonce || !signature) return false;

  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  const payload = `${expiresAtStr}.${nonce}`;
  const expectedSig = signPayload(payload);

  if (signature.length !== expectedSig.length) return false;
  return crypto.timingSafeEqual(
    Buffer.from(signature, "utf8"),
    Buffer.from(expectedSig, "utf8"),
  );
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function setAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  const { token, maxAge } = createSessionToken();
  store.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE_NAME);
}
