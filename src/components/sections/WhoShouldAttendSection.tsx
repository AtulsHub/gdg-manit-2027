export function WhoShouldAttendSection({
  prerequisites,
}: {
  prerequisites: string;
}) {
  return (
    <section
      id="audience"
      className="eligibility-section border-b border-[#111210]/15 bg-[#F6F3EC] py-20 text-[#111210] lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#1A4BFF]">
              04 — Who Should Come
            </p>
            <h2 className="mt-3 font-display text-4xl leading-[0.98] font-bold tracking-[-0.04em] text-[#111210] sm:text-5xl lg:text-6xl">
              New to AI agents? That&apos;s fine.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#262924] sm:text-lg">
              {prerequisites}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
