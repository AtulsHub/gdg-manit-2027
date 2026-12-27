import crypto from "node:crypto";
import { cookies, headers } from "next/headers";

export const ADMIN_COOKIE_NAME = "gdg_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours

// Rate limiting: max 5 failed attempts per 15-minute window per IP
const RATE_LIMIT_MAX_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

interface RateLimitEntry {
  attempts: number;
  resetAt: number;
}

// Persists across warm server invocations in the same runtime instance
const globalForAuth = globalThis as unknown as {
  __gdgAdminRevoked?: Map<string, number>;
  __gdgAdminRateLimit?: Map<string, RateLimitEntry>;
};

const revokedTokens =
  globalForAuth.__gdgAdminRevoked ?? new Map<string, number>();
globalForAuth.__gdgAdminRevoked = revokedTokens;

const rateLimits =
  globalForAuth.__gdgAdminRateLimit ?? new Map<string, RateLimitEntry>();
globalForAuth.__gdgAdminRateLimit = rateLimits;

function pruneExpiredMaps() {
  const now = Date.now();
  for (const [jti, exp] of revokedTokens.entries()) {
    if (now > exp) revokedTokens.delete(jti);
  }
  for (const [key, entry] of rateLimits.entries()) {
    if (now > entry.resetAt) rateLimits.delete(key);
  }
}

function getAdminPassword(): string | null {
  const pwd = process.env.ADMIN_PASSWORD;
  return pwd && pwd.length > 0 ? pwd : null;
}

function getSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET;
  return secret && secret.length >= 16 ? secret : null;
}

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function isAdminEnvConfigured(): {
  passwordConfigured: boolean;
  secretConfigured: boolean;
  ready: boolean;
} {
  const passwordConfigured = Boolean(getAdminPassword());
  const secretConfigured = Boolean(getSessionSecret());
  return {
    passwordConfigured,
    secretConfigured,
    ready: passwordConfigured && secretConfigured,
  };
}

/**
 * Constant-time password comparison against server-only ADMIN_PASSWORD.
 */
export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword();
  if (!expected || !candidate) return false;
  return crypto.timingSafeEqual(sha256(candidate), sha256(expected));
}

function signPayload(payload: string): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  return crypto
    .createHmac("sha256", secret)
    .update(payload, "utf8")
    .digest("hex");
}

function parseToken(token: string | undefined): {
  expiresAt: number;
  jti: string;
  signature: string;
  payload: string;
} | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [expiresAtStr, jti, signature] = parts;
  if (!expiresAtStr || !jti || !signature) return null;
  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt)) return null;
  return { expiresAt, jti, signature, payload: `${expiresAtStr}.${jti}` };
}

export function createSessionToken(): { token: string; maxAge: number } | null {
  const expiresAt = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const jti = crypto.randomBytes(24).toString("hex");
  const payload = `${expiresAt}.${jti}`;
  const signature = signPayload(payload);
  if (!signature) return null;
  return {
    token: `${payload}.${signature}`,
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export function verifySessionToken(token: string | undefined): boolean {
  pruneExpiredMaps();
  if (!isAdminEnvConfigured().ready) return false;
  const parsed = parseToken(token);
  if (!parsed) return false;

  if (Date.now() > parsed.expiresAt) return false;
  if (revokedTokens.has(parsed.jti)) return false;

  const expectedSig = signPayload(parsed.payload);
  if (!expectedSig || parsed.signature.length !== expectedSig.length) {
    return false;
  }

  return crypto.timingSafeEqual(
    Buffer.from(parsed.signature, "utf8"),
    Buffer.from(expectedSig, "utf8"),
  );
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/**
 * Defense-in-depth authorization guard for any admin Server Action or mutation.
 */
export async function requireAdminSession(): Promise<void> {
  const ok = await isAdminAuthenticated();
  if (!ok) {
    throw new Error("Unauthorized");
  }
}

export async function setAdminSessionCookie(): Promise<boolean> {
  const created = createSessionToken();
  if (!created) return false;
  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, created.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: created.maxAge,
  });
  return true;
}

export async function revokeAndClearAdminSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  const parsed = parseToken(token);
  if (parsed) {
    revokedTokens.set(parsed.jti, parsed.expiresAt);
  }
  store.delete(ADMIN_COOKIE_NAME);
}

async function getClientKey(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = h.get("x-real-ip")?.trim();
  return forwarded || realIp || "local";
}

export async function checkLoginRateLimit(): Promise<{
  allowed: boolean;
  retryAfterMinutes: number;
}> {
  pruneExpiredMaps();
  const key = await getClientKey();
  const entry = rateLimits.get(key);
  if (!entry) return { allowed: true, retryAfterMinutes: 0 };
  if (Date.now() > entry.resetAt) {
    rateLimits.delete(key);
    return { allowed: true, retryAfterMinutes: 0 };
  }
  if (entry.attempts >= RATE_LIMIT_MAX_ATTEMPTS) {
    const remainingMs = Math.max(0, entry.resetAt - Date.now());
    return {
      allowed: false,
      retryAfterMinutes: Math.max(1, Math.ceil(remainingMs / 60000)),
    };
  }
  return { allowed: true, retryAfterMinutes: 0 };
}

export async function recordFailedLoginAttempt(): Promise<void> {
  const key = await getClientKey();
  const now = Date.now();
  const existing = rateLimits.get(key);
  if (!existing || now > existing.resetAt) {
    rateLimits.set(key, {
      attempts: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
  } else {
    existing.attempts += 1;
  }
}

export async function clearLoginRateLimit(): Promise<void> {
  const key = await getClientKey();
  rateLimits.delete(key);
}

/**
 * Basic same-origin CSRF check for state-changing admin actions.
 */
export async function verifySameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("host");
  if (!origin || !host) return true; // Non-browser or same-origin direct invocation
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
