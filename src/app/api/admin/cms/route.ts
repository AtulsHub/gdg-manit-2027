import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { requireAdminSession, verifySameOrigin } from "@/lib/admin-auth";
import {
  resetCmsOverrides,
  saveCmsOverrides,
  type CmsContentBundle,
} from "@/lib/cms-store";

export async function POST(request: Request) {
  try {
    const sameOrigin = await verifySameOrigin();
    if (!sameOrigin) {
      return NextResponse.json(
        { ok: false, message: "Invalid request origin." },
        { status: 403 },
      );
    }

    await requireAdminSession();

    const payload = (await request.json()) as Omit<CmsContentBundle, "updatedAt">;
    const saved = saveCmsOverrides(payload);
    revalidatePath("/");
    revalidatePath("/admin/dashboard");

    return NextResponse.json({
      ok: true,
      message: "Changes saved and live on the website!",
      updatedAt: saved.updatedAt,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return NextResponse.json(
        { ok: false, message: "Session expired. Please sign in again." },
        { status: 401 },
      );
    }
    if (err instanceof ZodError) {
      const first = err.issues[0];
      return NextResponse.json(
        {
          ok: false,
          message: first
            ? `${first.path.join(".")}: ${first.message}`
            : "Validation failed. Please check your inputs.",
        },
        { status: 400 },
      );
    }
    return NextResponse.json(
      {
        ok: false,
        message:
          "Could not save changes on this server filesystem (read-only on serverless hosts like Vercel).",
      },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  try {
    const sameOrigin = await verifySameOrigin();
    if (!sameOrigin) {
      return NextResponse.json(
        { ok: false, message: "Invalid request origin." },
        { status: 403 },
      );
    }

    await requireAdminSession();

    resetCmsOverrides();
    revalidatePath("/");
    revalidatePath("/admin/dashboard");

    return NextResponse.json({
      ok: true,
      message: "Reset to default src/config values.",
    });
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return NextResponse.json(
        { ok: false, message: "Session expired. Please sign in again." },
        { status: 401 },
      );
    }
    return NextResponse.json(
      { ok: false, message: "Could not reset overrides." },
      { status: 500 },
    );
  }
}
