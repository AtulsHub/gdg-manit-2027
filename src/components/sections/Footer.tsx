import Link from "next/link";
import type { EventConfig, NavigationItem } from "@/config/schema";
import { GoogleDots } from "@/components/ui/BrandIcons";

export function Footer({
  event,
  navigation,
}: {
  event: EventConfig;
  navigation: NavigationItem[];
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#111210] py-16 text-[#F6F3EC]">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-10 border-b border-[#F6F3EC]/15 pb-12 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#FFD000]">
              {event.subtitle}
            </p>
            <p className="mt-3 font-display text-5xl leading-none font-bold tracking-[-0.05em] sm:text-7xl">
              GENX <span className="text-[#1A4BFF]">2027</span>
            </p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-8 gap-y-2">
            {navigation.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#F6F3EC]/75 transition hover:text-[#FFD000]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 text-xs text-[#F6F3EC]/60 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <GoogleDots />
            <span>
              © {year} {event.legal.copyrightHolder}. {event.legal.disclaimer}
            </span>
          </div>
          <div className="flex gap-6">
            <Link href="/code-of-conduct" className="hover:text-[#FFD000]">
              Code of Conduct
            </Link>
            <Link href="/privacy" className="hover:text-[#FFD000]">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
