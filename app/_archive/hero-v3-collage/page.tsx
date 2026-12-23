import Link from "next/link";
import { AutoTableStateThumb } from "@/components/city/AutoTableStateThumb";
import { OwtingEventThumb } from "@/components/city/OwtingEventThumb";
import { CrmMarketplaceThumb } from "@/components/city/CrmMarketplaceThumb";
import { BuiltWithBadge } from "@/components/city/BuiltWithBadge";
import { TypewriterHeadline } from "@/components/city/TypewriterHeadline";
import { CASE_STUDIES, type CaseStudy } from "@/lib/case-studies";
import { CollageScale } from "@/components/hero/CollageScale";
import { CollageStage } from "@/components/hero/CollageStage";
import { ExplodeOnScroll } from "@/components/hero/ExplodeOnScroll";

// ARCHIVE, hero version 3: a copy of the home page with the paper-collage hero (photo cut-out on dotted paper).
// Not routed (the _archive folder is private). It renders with the shared stage in components/hero.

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

export default function CollagePreviewPage() {
  return (
    <div style={{ fontFamily: "var(--font-manrope), ui-sans-serif, system-ui, sans-serif" }}>
      {/* Hero: dotted paper, headline on top, the collage stage below. It scrolls away normally (no pin, no slide-over). */}
      <div className="relative">
      {/* The wrapper carries the paper's soft shadow; the section itself is clipped to the torn edge. */}
      <div className="relative z-10" style={{ filter: "drop-shadow(0 3px 2px rgba(17,17,17,0.14))" }}>
      <section
        className="flex min-h-[calc(100vh-67px)] flex-col items-center overflow-hidden px-6 pt-10 text-center text-charcoal sm:pt-12"
        style={{
          backgroundColor: "#f1ecdc",
          backgroundImage: "radial-gradient(rgba(120,110,85,0.32) 1.3px, transparent 1.6px)",
          backgroundSize: "18px 18px",
          clipPath: TORN,
          paddingBottom: 18,
        }}
      >
        <span
          className="mb-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium tracking-wide text-charcoal/60"
          style={{ borderColor: "rgba(117,115,114,0.2)", backgroundColor: "rgba(255,255,255,0.6)" }}
        >
          <span className="size-1.5 rounded-full bg-sky" />
          Based in San Francisco
        </span>

        <h1
          className="min-h-[2.4em] max-w-4xl text-[2.4rem] font-extrabold leading-[1.2] tracking-[-1px] text-balance sm:text-[3rem] md:text-[3.4rem]"
          style={{ fontFamily: "var(--font-sora), ui-sans-serif, system-ui, sans-serif" }}
        >
          <TypewriterHeadline />
        </h1>

        <p className="mx-auto mt-4 max-w-[46ch] text-base leading-relaxed text-charcoal/75 sm:text-lg">
          I&apos;m a systems thinker who designs for two sides at once, giving the business the
          reliability it runs on and the customer the simplicity they expect.
        </p>

        <div className="flex flex-1 flex-col items-center justify-end pb-9 pt-6">
          <CollageScale w={640} h={480}>
            <ExplodeOnScroll w={640} h={480}>
              <CollageStage />
            </ExplodeOnScroll>
          </CollageScale>
        </div>
      </section>
      </div>
      {/* Work follows the hero in normal flow; its top 18px sits under the torn edge. */}
      <section id="work" className="relative -mt-[18px] bg-snow px-6 pb-24 pt-[calc(6rem+18px)] sm:px-10 sm:pb-32 sm:pt-[calc(8rem+18px)]">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-16 text-center text-5xl font-bold sm:text-6xl" style={{ fontFamily: "var(--font-sora), ui-sans-serif, system-ui, sans-serif" }}>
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

/* -------------------- Work card (same as the live home page) -------------------- */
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
          <h3 className="text-2xl font-semibold leading-tight transition-colors group-hover:text-sky sm:text-3xl" style={{ fontFamily: "var(--font-sora), ui-sans-serif, system-ui, sans-serif" }}>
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
