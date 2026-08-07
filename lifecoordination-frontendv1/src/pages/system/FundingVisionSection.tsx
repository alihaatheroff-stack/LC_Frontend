const FUNDING_STATS = [
  { value: "84", label: "Features & Platforms" },
  { value: "$500K", label: "MVP Total " },
  { value: "$1M", label: "Full Version " },
] as const;

const FundingVisionSection = () => {
  return (
    <section className="relative isolate overflow-hidden bg-white py-10 md:py-14 border-y border-zinc-200/80">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(48,40,138,0.07),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_35%_at_100%_100%,rgba(15,23,42,0.04),transparent_50%)]" />
      </div>

      <div className="relative container mx-auto px-4">
        <div className="max-w-3xl text-left">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary">
            The path forward
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl">
            Funding the Vision
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 md:text-base">
            If all 2.4 billion Christians gave just $1 a day, revival could be achieved in a year or
            less. MVPs at $5,000 each serve as stepping stones to test, refine, and serve the
            community.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3 md:mt-10 md:gap-4">
          {FUNDING_STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-primary/25 bg-primary/5 px-5 py-6 text-center shadow-[0_10px_30px_-24px_rgba(48,40,138,0.28)]"
            >
              <div className="font-display text-3xl font-black tracking-tight text-primary md:text-4xl">
                {stat.value}
              </div>
              <p className="mt-2 text-sm font-semibold text-zinc-700 md:text-[15px]">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FundingVisionSection;
