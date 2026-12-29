import Link from "next/link";
import { AutoTableStateThumb } from "@/components/city/AutoTableStateThumb";
import { OwtingEventThumb } from "@/components/city/OwtingEventThumb";
import { CrmMarketplaceThumb } from "@/components/city/CrmMarketplaceThumb";
import { BuiltWithBadge } from "@/components/city/BuiltWithBadge";
import { TypewriterHeadline } from "@/components/city/TypewriterHeadline";
import { CASE_STUDIES, type CaseStudy } from "@/lib/case-studies";
import { HighFog } from "@/components/hero/HighFog";
import { CollageScale } from "@/components/hero/CollageScale";
import { CollageStage } from "@/components/hero/CollageStage";
import { ExplodeOnScroll } from "@/components/hero/ExplodeOnScroll";
import { ExperienceSection } from "@/components/ExperienceSection";

// Home page. Hero version 4: Anny in a paper-collage sticker style on a blue sky, with the Golden Gate Bridge, fog and a grass hill.
// Earlier hero versions are kept in app/_archive (see its README).

// Ragged "torn paper" bottom edge for the hero (percent along the width, px up from the bottom).

const TORN = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const x = 100 - (i * 100) / 48;
    const y = 3 + Math.round(11 * Math.abs(Math.sin(i * 2.37 + 1.1)) + 3 * Math.abs(Math.sin(i * 0.9)));
    pts.push(`${x.toFixed(2)}% calc(100% - ${y}px)`);
  }
  return `polygon(0 0, 100% 0, ${pts.join(", ")})`;
})();

export default function CityPage() {
  return (
    <div style={{ fontFamily: "var(--font-manrope), ui-sans-serif, system-ui, sans-serif" }}>
      {/* Hero: dotted paper, headline on top, the collage stage below. It scrolls away normally (no pin, no slide-over). */}
      <div className="relative">
      {/* The paper's soft shadow sits on a thin static strip behind the torn edge (a filter on the whole hero re-rendered every frame and made the page laggy). The section itself is clipped to the torn edge. */}
      <div className="relative z-10">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0" style={{ height: 28, filter: "drop-shadow(0 3px 2px rgba(17,17,17,0.14))" }}>
        <div className="absolute inset-0" style={{ clipPath: TORN, backgroundColor: "#adc9ea" }} />
      </div>
      <section
        className="relative flex flex-col items-center overflow-hidden px-6 text-center text-charcoal"
        style={{
          backgroundColor: "#8fb2de",
          backgroundImage: "linear-gradient(180deg, #7fa6d8 0%, #93b6e0 45%, #adc9ea 100%)",
          clipPath: TORN,
          minHeight: "calc(100vh - 10px)", // the floating pill nav overlays the top of the hero
          paddingTop: "calc(3rem + 57px)", // clears the pill nav (it ends about 68px from the top)
          paddingBottom: 18,
        }}
      >
        {/* Back layer: drifting fog. The bridge and the grass hill are drawn inside the stage so they stay lined up with her */}
        <HighFog />
        {/* Film grain over the sky, like the reference */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")",
            mixBlendMode: "overlay",
            opacity: 0.65,
          }}
        />

        <div className="relative z-10 flex w-full flex-1 flex-col items-center">
          <h1
            className="min-h-[2.4em] max-w-4xl text-[2.4rem] text-[#111] font-semibold leading-[1.2] tracking-[-1px] text-balance sm:text-[3rem] md:text-[3.4rem]"
            style={{ fontFamily: "var(--font-sora), ui-sans-serif, system-ui, sans-serif" }}
          >
            <TypewriterHeadline nameClassName="text-[#569AEB]" />
          </h1>

          <p className="mx-auto mt-4 max-w-[46ch] text-base font-medium leading-relaxed text-[#111]/90 sm:text-lg">
            I&apos;m a systems thinker who designs for two sides at once, giving the business the
            reliability it runs on and the customer the simplicity they expect.
          </p>

          <div className="flex flex-1 flex-col items-center justify-end pb-9 pt-6">
            <CollageScale w={640} h={480} reserve={10}>
              <ExplodeOnScroll w={640} h={480}>
                <CollageStage showWindow={false} sticker scene props={false} />
              </ExplodeOnScroll>
            </CollageScale>
          </div>
        </div>
      </section>
      </div>
      <ExperienceSection />
      {/* Work follows Experience in normal flow. */}
      <section id="work" className="relative bg-snow px-6 pb-24 pt-24 sm:px-10 sm:pb-32 sm:pt-32">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-10 text-center text-[2rem] font-bold sm:text-[2.5rem]" style={{ fontFamily: "var(--font-sora), ui-sans-serif, system-ui, sans-serif" }}>
            Work
          </h2>

          <div className="flex flex-col gap-8">
            {CASE_STUDIES.map((cs, idx) => (
              <MenuRow key={cs.slug} cs={cs} flip={idx % 2 === 1} />
            ))}
          </div>
        </div>
      </section>
      </div>

      <BuiltWithBadge />
    </div>
  );
}

/* -------------------- Work card -------------------- */
function MenuRow({ cs, flip }: { cs: CaseStudy; flip?: boolean }) {
  const thumb =
    cs.slug === "auto-table-assignment" ? (
      <AutoTableStateThumb />
    ) : cs.slug === "ai-event-planning" ? (
      <OwtingEventThumb />
    ) : cs.slug === "crm-marketplace" ? (
      <CrmMarketplaceThumb />
    ) : null;

  return (
    <Link
      href={`/projects/${cs.slug}`}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-charcoal/10 bg-white transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-charcoal/20 hover:shadow-[0_14px_34px_rgba(17,17,17,0.08)] ${
        flip ? "md:flex-row-reverse" : "md:flex-row"
      }`}
    >
      <div
        className="flex min-h-[288px] items-center justify-center overflow-hidden p-6 md:w-[420px] md:shrink-0"
        style={{
          background:
            "linear-gradient(135deg, rgba(144,202,249,0.20) 0%, rgba(248,249,250,0.95) 55%, rgba(233,236,239,0.9) 100%)",
        }}
      >
        {thumb ?? (
          <div
            className="h-[52px] w-full max-w-[300px] rounded-xl border border-dashed"
            style={{ borderColor: "rgba(117,115,114,0.28)" }}
            aria-hidden
          />
        )}
      </div>

      <div className="flex flex-1 flex-col justify-center p-6 sm:p-8">
        <div className="flex items-baseline gap-4">
          <h3 className="text-2xl font-semibold leading-tight transition-colors group-hover:text-[#569AEB] sm:text-3xl" style={{ fontFamily: "var(--font-sora), ui-sans-serif, system-ui, sans-serif" }}>
            {cs.title}
          </h3>
          <span
            aria-hidden
            className="hidden h-px flex-1 translate-y-[-2px] sm:block"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to right, currentColor 0 2px, transparent 2px 6px)",
              color: "rgba(0,0,0,0.22)",
            }}
          />
          <span className="ml-auto font-mono text-sm text-charcoal/55 sm:ml-0">
            {`’${String(cs.year).slice(-2)}`}
          </span>
        </div>

        <p className="mt-3 max-w-[80ch] text-base italic leading-relaxed text-charcoal/70 sm:text-lg">
          <span dangerouslySetInnerHTML={{ __html: cs.tagline }} />
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {cs.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-charcoal/20 px-3 py-1 font-mono text-[11px] text-charcoal/65"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
