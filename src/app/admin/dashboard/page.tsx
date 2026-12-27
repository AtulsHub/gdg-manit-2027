import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLiveCmsBundle } from "@/lib/cms-store";
import { logoutAdmin } from "@/app/admin/actions";
import { CmsEditor } from "@/components/admin/CmsEditor";
import { GoogleDots } from "@/components/ui/BrandIcons";

export const metadata: Metadata = {
  title: "Admin CMS Dashboard",
  description: "Edit and publish GDG workshop website content.",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    redirect("/admin/login");
  }

  const bundle = getLiveCmsBundle();

  return (
    <main id="main-content" className="relative min-h-dvh pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_0%,rgba(66,133,244,0.12),transparent_65%)]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 pt-10 sm:px-8">
        <header className="glass-surface mb-8 flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:p-7">
          <div>
            <div className="inline-flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4285F4]">
              <GoogleDots />
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Admin CMS Editor</span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
              {bundle.event.communityName}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Edit event details, venue, links, syllabus, schedule, and FAQs.
              Changes save immediately and update the live site.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-11 items-center rounded-xl border border-slate-700 bg-slate-900/75 px-4 text-sm font-medium text-slate-200 transition hover:border-[#4285F4] hover:text-white"
            >
              View Live Site
            </Link>
            <form action={logoutAdmin}>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 text-sm font-medium text-rose-200 transition hover:bg-rose-500/20"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign Out
              </button>
            </form>
          </div>
        </header>

        <CmsEditor initial={bundle} />
      </div>
    </main>
  );
}
