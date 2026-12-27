import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  FileCode2,
  HelpCircle,
  Image as ImageIcon,
  LogOut,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import {
  eventConfig,
  faqsConfig,
  mediaConfig,
  projectsConfig,
  scheduleConfig,
  speakersConfig,
  sponsorsConfig,
  topicsConfig,
} from "@/config";
import {
  isAdminAuthenticated,
  isAdminPasswordConfigured,
} from "@/lib/admin-auth";
import { formatDateRangeIST } from "@/lib/date";
import { getDerivedRegistration } from "@/lib/registration";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { logoutAdmin } from "./actions";

export const metadata: Metadata = {
  title: "Admin",
  description: "Protected organizer dashboard for workshop readiness.",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const configured = isAdminPasswordConfigured();
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return (
      <main
        id="main-content"
        className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-20"
      >
        <div
          aria-hidden="true"
          className="bg-grid-fine bg-grid-mask pointer-events-none fixed inset-0"
        />
        <div className="relative z-10 w-full">
          <AdminLoginForm configured={configured} />
        </div>
      </main>
    );
  }

  const registration = getDerivedRegistration(eventConfig);
  const formattedDate = formatDateRangeIST(
    eventConfig.startDate,
    eventConfig.endDate,
  );
  const confirmedSpeakers = speakersConfig.filter((s) => s.consentConfirmed);
  const confirmedTimes = scheduleConfig.filter((s) =>
    Boolean(s.startTime || s.timeLabel),
  );
  const unansweredFaqs = faqsConfig.filter((f) => f.answer === null);
  const approvedGallery = mediaConfig.gallery.filter((g) => g.consentConfirmed);
  const pendingChecklist = eventConfig.beforeYouCome.filter(
    (item) => !item.isConfirmed,
  );

  const metrics = [
    {
      label: "Event Date",
      value: formattedDate ? "Confirmed" : "TBA",
      detail: formattedDate ?? "Set startDate in src/config/event.ts",
      ready: Boolean(formattedDate),
      icon: CalendarDays,
    },
    {
      label: "Registration",
      value: registration.effectiveStatus.toUpperCase(),
      detail: eventConfig.unstopUrl ?? "No Unstop URL configured yet",
      ready: registration.canRegister,
      icon: Ticket,
    },
    {
      label: "Speakers (Consented)",
      value: String(confirmedSpeakers.length),
      detail:
        confirmedSpeakers.length > 0
          ? `${confirmedSpeakers.length} published`
          : "Add in src/config/speakers.ts",
      ready: confirmedSpeakers.length > 0,
      icon: Users,
    },
    {
      label: "Schedule Timings",
      value: `${confirmedTimes.length} / ${scheduleConfig.length}`,
      detail:
        confirmedTimes.length === scheduleConfig.length
          ? "All timings confirmed"
          : "Unconfirmed slots show TBA",
      ready: confirmedTimes.length === scheduleConfig.length,
      icon: FileCode2,
    },
    {
      label: "Gallery Photos",
      value: String(approvedGallery.length),
      detail:
        approvedGallery.length > 0
          ? "Section visible on site"
          : "Section hidden until photos added",
      ready: approvedGallery.length > 0,
      icon: ImageIcon,
    },
    {
      label: "FAQs Pending Answer",
      value: String(unansweredFaqs.length),
      detail:
        unansweredFaqs.length === 0
          ? "All FAQs answered"
          : 'Displaying "Details will be announced soon"',
      ready: unansweredFaqs.length === 0,
      icon: HelpCircle,
    },
  ];

  const envStatus = [
    {
      name: "ADMIN_PASSWORD",
      present: Boolean(process.env.ADMIN_PASSWORD),
      scope: "Server-only",
    },
    {
      name: "ADMIN_SESSION_SECRET",
      present: Boolean(process.env.ADMIN_SESSION_SECRET),
      scope: "Server-only",
    },
    {
      name: "NEXT_PUBLIC_SITE_URL",
      present: Boolean(process.env.NEXT_PUBLIC_SITE_URL),
      scope: "Public",
    },
    {
      name: "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME",
      present: Boolean(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim()),
      scope: "Public (Optional)",
    },
  ];

  return (
    <main id="main-content" className="relative min-h-dvh pb-24">
      <div
        aria-hidden="true"
        className="bg-grid-fine bg-grid-mask pointer-events-none fixed inset-0 opacity-60"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="glass-surface flex flex-col items-start justify-between gap-4 rounded-[var(--radius-panel)] p-6 sm:flex-row sm:items-center sm:p-7">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Protected Admin Console</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              {eventConfig.communityName}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Live readiness snapshot from your Zod-validated{" "}
              <code className="font-mono text-xs text-blue-200">
                src/config/
              </code>{" "}
              files.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-xl border border-slate-700 bg-slate-900/75 px-4 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:text-white"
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

        {/* Readiness KPIs */}
        <section aria-label="Configuration readiness" className="mt-8">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
            Workshop Readiness
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.label}
                  className="glass-surface rounded-[var(--radius-card)] p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/90 text-blue-300">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    {m.ready ? (
                      <CheckCircle2
                        className="h-5 w-5 text-emerald-400"
                        aria-label="Confirmed"
                      />
                    ) : (
                      <CircleAlert
                        className="h-5 w-5 text-amber-300"
                        aria-label="Pending"
                      />
                    )}
                  </div>
                  <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-400">
                    {m.label}
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-slate-50">
                    {m.value}
                  </p>
                  <p className="mt-1.5 truncate text-xs text-slate-300">
                    {m.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Details & Env Status */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="glass-surface rounded-[var(--radius-card)] p-6">
            <h2 className="text-lg font-semibold text-slate-50">
              Pending Config Items
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 px-4 py-2.5">
                <span>Proposed syllabus confirmed?</span>
                <span className="font-mono text-xs text-amber-200">
                  {topicsConfig.isConfirmedSyllabus ? "Yes" : "No (Proposed)"}
                </span>
              </li>
              <li className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 px-4 py-2.5">
                <span>Project tracks finalized?</span>
                <span className="font-mono text-xs text-amber-200">
                  {projectsConfig.isSampleIdeas ? "No (Sample Ideas)" : "Yes"}
                </span>
              </li>
              <li className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 px-4 py-2.5">
                <span>Official GDG logo replaced?</span>
                <span className="font-mono text-xs text-amber-200">
                  {eventConfig.isGdgLogoConfirmed ? "Yes" : "Placeholder"}
                </span>
              </li>
              <li className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 px-4 py-2.5">
                <span>Confirmed sponsors</span>
                <span className="font-mono text-xs text-slate-200">
                  {sponsorsConfig.length}
                </span>
              </li>
              <li className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 px-4 py-2.5">
                <span>Setup checklist items still TBA</span>
                <span className="font-mono text-xs text-slate-200">
                  {pendingChecklist.length} / {eventConfig.beforeYouCome.length}
                </span>
              </li>
            </ul>
          </section>

          <section className="glass-surface rounded-[var(--radius-card)] p-6">
            <h2 className="text-lg font-semibold text-slate-50">
              Environment Variables
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Only presence status is displayed — secret values are never sent
              to the browser.
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {envStatus.map((env) => (
                <li
                  key={env.name}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-950/60 px-4 py-2.5"
                >
                  <div className="min-w-0">
                    <code className="block truncate font-mono text-xs text-slate-100">
                      {env.name}
                    </code>
                    <span className="text-[11px] text-slate-400">
                      {env.scope}
                    </span>
                  </div>
                  <span
                    className={
                      env.present
                        ? "shrink-0 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-200"
                        : "shrink-0 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 font-mono text-[11px] text-slate-300"
                    }
                  >
                    {env.present ? "Set" : "Missing"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
