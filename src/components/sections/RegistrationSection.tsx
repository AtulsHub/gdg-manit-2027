import { ArrowUpRight, Bell } from "lucide-react";
import type { EventConfig } from "@/config/schema";
import { getDerivedRegistration } from "@/lib/registration";
import { AddToCalendarButton } from "@/components/ui/AddToCalendarButton";

export function RegistrationSection({ event }: { event: EventConfig }) {
  const reg = getDerivedRegistration(event);

  return (
    <section
      id="register"
      className="bg-[#1A4BFF] py-24 text-[#F6F3EC] lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#FFD000]">
              05 — Registration
            </p>
            <h2 className="mt-4 font-display text-5xl leading-[0.94] font-bold tracking-[-0.045em] sm:text-6xl lg:text-7xl">
              Want to join us on{" "}
              <span className="text-[#FFD000]">16 January?</span>
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#F6F3EC]/95 sm:text-xl">
              Registration opens soon. Save the date for 16 January.
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
              {reg.canRegister && reg.href ? (
                <a
                  href={reg.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-registration-status={reg.effectiveStatus}
                  className="inline-flex min-h-14 items-center gap-2 bg-[#FFD000] px-9 py-4 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#111210] transition hover:bg-white"
                >
                  Register Now <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  data-registration-status={reg.effectiveStatus}
                  className="inline-flex min-h-14 cursor-not-allowed items-center border-2 border-[#F6F3EC] bg-[#111210] px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#FFD000]"
                >
                  Registration Opening Soon
                </button>
              )}

              {!reg.canRegister && event.notifyUrl ? (
                <a
                  href={event.notifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-14 items-center gap-2 bg-[#FFD000] px-7 py-4 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#111210] transition hover:bg-white"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  Notify Me
                </a>
              ) : null}
            </div>

            <AddToCalendarButton
              event={event}
              className="rounded-none border-[#F6F3EC]/55 bg-transparent text-[#F6F3EC] hover:border-[#FFD000] hover:bg-white/10"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
