"use server";

import { redirect } from "next/navigation";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  isAdminEnvConfigured,
  recordFailedLoginAttempt,
  revokeAndClearAdminSession,
  setAdminSessionCookie,
  verifyAdminPassword,
  verifySameOrigin,
} from "@/lib/admin-auth";

export interface AdminLoginState {
  error: string | null;
}

export async function loginAdmin(
  _prevState: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  const sameOrigin = await verifySameOrigin();
  if (!sameOrigin) {
    return { error: "Invalid request origin. Please reload and try again." };
  }

  const env = isAdminEnvConfigured();
  if (!env.ready) {
    return {
      error:
        "Server admin credentials are not fully configured. Set ADMIN_PASSWORD and SESSION_SECRET (min 16 chars) in environment variables.",
    };
  }

  const limit = await checkLoginRateLimit();
  if (!limit.allowed) {
    return {
      error: `Too many failed login attempts. Please try again in ${limit.retryAfterMinutes} minute${limit.retryAfterMinutes === 1 ? "" : "s"}.`,
    };
  }

  const password = String(formData.get("password") ?? "");
  if (!password) {
    return { error: "Please enter the admin password." };
  }

  if (!verifyAdminPassword(password)) {
    await recordFailedLoginAttempt();
    return { error: "Incorrect password. Please try again." };
  }

  await clearLoginRateLimit();
  const ok = await setAdminSessionCookie();
  if (!ok) {
    return { error: "Unable to create session. Please check server config." };
  }

  redirect("/admin/dashboard");
}

export async function logoutAdmin(): Promise<void> {
  const sameOrigin = await verifySameOrigin();
  if (!sameOrigin) {
    return;
  }
  await revokeAndClearAdminSession();
  redirect("/admin/login");
}
