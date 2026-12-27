import type { Metadata } from "next";
import Link from "next/link";
import { eventConfig } from "@/config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy information for ${eventConfig.communityName}.`,
};

export default function PrivacyPage() {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-24">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center text-sm font-medium text-cyan-300 transition hover:text-cyan-200"
      >
        ← Back to Workshop
      </Link>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-50">
        Privacy Notice
      </h1>
      <p className="mt-4 text-slate-300">
        This website for the {eventConfig.title} workshop hosted by{" "}
        {eventConfig.communityName} is designed to minimize data collection.
      </p>

      <div className="mt-10 space-y-8 text-slate-300">
        <section>
          <h2 className="text-xl font-semibold text-slate-100">
            No Tracking by Default
          </h2>
          <p className="mt-2 leading-relaxed">
            This site does not include third-party advertising trackers, cookies, or
            behavioral analytics by default. If privacy-respecting analytics are enabled
            later, this page will be updated to describe exactly what is measured.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-slate-100">
            Event Registration
          </h2>
          <p className="mt-2 leading-relaxed">
            This website does not store accounts or registration data. When registration
            opens, clicking Register directs you to Unstop, which operates under its own
            privacy policy and terms of service.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-slate-100">
            Speaker Profiles & Event Photos
          </h2>
          <p className="mt-2 leading-relaxed">
            Speaker biographies, portraits, and event gallery photographs are published
            only after obtaining consent. To request removal or correction of any published
            content, please contact the organizers once official contact channels are
            announced.
          </p>
        </section>
      </div>
    </main>
  );
}
