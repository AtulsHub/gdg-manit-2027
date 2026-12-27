import Link from "next/link";
import type { EventConfig, NavigationItem } from "@/config/schema";
import { GoogleDots } from "@/components/ui/BrandIcons";
import { RegisterButton } from "@/components/ui/RegisterButton";

export function Footer({
  event,
  navigation,
}: {
  event: EventConfig;
  navigation: NavigationItem[];
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--color-rule)] bg-[#02040a] py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#top"
              className="inline-flex min-h-11 items-center gap-3 text-slate-100"
              aria-label="Return to top"
            >
              <GoogleDots />
              <span className="font-display text-sm font-semibold">
                {event.communityName}
              </span>
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--color-text-muted)]">
              {event.title} — {event.subtitle}.
            </p>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-500">
              {event.legal.disclaimer}
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
              Explore
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-y-1 text-sm">
              {navigation.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="inline-flex min-h-11 items-center text-[var(--color-text-secondary)] transition hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#contact"
                  className="inline-flex min-h-11 items-center text-[var(--color-text-secondary)] transition hover:text-white"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
              Participate
            </h2>
            <div className="mt-4">
              <RegisterButton event={event} size="sm" />
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[var(--color-rule)] pt-7 text-xs text-[var(--color-text-muted)] sm:flex-row sm:items-center">
          <p>
            © {year} {event.legal.copyrightHolder}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-7">
            <Link
              href="/code-of-conduct"
              className="inline-flex min-h-11 items-center transition hover:text-slate-100"
            >
              Code of Conduct
            </Link>
            <Link
              href="/privacy"
              className="inline-flex min-h-11 items-center transition hover:text-slate-100"
            >
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
