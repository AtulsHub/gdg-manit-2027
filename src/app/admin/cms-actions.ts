"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { requireAdminSession, verifySameOrigin } from "@/lib/admin-auth";
import {
  resetCmsOverrides,
  saveCmsOverrides,
  type CmsContentBundle,
} from "@/lib/cms-store";

export interface CmsActionResult {
  ok: boolean;
  message: string;
  updatedAt?: string;
}

export async function saveCmsContent(
  payload: Omit<CmsContentBundle, "updatedAt">,
): Promise<CmsActionResult> {
  try {
    const sameOrigin = await verifySameOrigin();
    if (!sameOrigin) {
      return { ok: false, message: "Invalid request origin." };
    }
    await requireAdminSession();

    const saved = saveCmsOverrides(payload);
    revalidatePath("/");
    revalidatePath("/admin/dashboard");
    return {
      ok: true,
      message: "Changes saved and live on the website!",
      updatedAt: saved.updatedAt,
    };
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return { ok: false, message: "Session expired. Please sign in again." };
    }
    if (err instanceof ZodError) {
      const first = err.issues[0];
      return {
        ok: false,
        message: first
          ? `${first.path.join(".")}: ${first.message}`
          : "Validation failed. Please check your inputs.",
      };
    }
    return {
      ok: false,
      message: "Could not save changes. Check server file permissions.",
    };
  }
}

export async function resetCmsContent(): Promise<CmsActionResult> {
  try {
    const sameOrigin = await verifySameOrigin();
    if (!sameOrigin) {
      return { ok: false, message: "Invalid request origin." };
    }
    await requireAdminSession();

    resetCmsOverrides();
    revalidatePath("/");
    revalidatePath("/admin/dashboard");
    return { ok: true, message: "Reset to default src/config values." };
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return { ok: false, message: "Session expired. Please sign in again." };
    }
    return { ok: false, message: "Could not reset overrides." };
  }
}
