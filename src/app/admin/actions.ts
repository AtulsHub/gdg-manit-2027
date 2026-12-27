"use server";

import { revalidatePath } from "next/cache";
import {
  clearAdminSessionCookie,
  isAdminPasswordConfigured,
  setAdminSessionCookie,
  verifyAdminPassword,
} from "@/lib/admin-auth";

export interface AdminLoginState {
  error: string | null;
}

export async function loginAdmin(
  _prevState: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  if (!isAdminPasswordConfigured()) {
    return {
      error: "ADMIN_PASSWORD is not configured in environment variables.",
    };
  }

  const password = String(formData.get("password") ?? "");
  if (!password) {
    return { error: "Please enter the admin password." };
  }

  if (!verifyAdminPassword(password)) {
    return { error: "Incorrect password. Please try again." };
  }

  await setAdminSessionCookie();
  revalidatePath("/admin");
  return { error: null };
}

export async function logoutAdmin(): Promise<void> {
  await clearAdminSessionCookie();
  revalidatePath("/admin");
}
