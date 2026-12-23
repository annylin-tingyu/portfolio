import { CityFog } from "@/components/city/CityFog";
import { TypewriterHeadline } from "@/components/city/TypewriterHeadline";

// ARCHIVE, hero version 1 (the city hero): the live home page hero until December 2026.
// Pale sky gradient, drifting fog, the die-cut Golden Gate Bridge sticker, centered headline with a typewriter,
// "Based in San Francisco" chip, floating pill nav (components/CityHeader). The page below it was the Work list.
// Kept as a standalone component so the evolution can be shown later. It is not routed (the _archive folder is private).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function CityHeroV1() {
  return (
    <section
      className="relative min-h-screen overflow-hidden text-charcoal"
      style={{
        backgroundColor: "#f8f9fa",
        backgroundImage:
          "linear-gradient(180deg, #a9ccec 0%, #c9def1 26%, #e8f0f7 52%, #f8f9fa 76%)",
        backgroundSize: "100% 100%",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Ambient fog drifting left → right */}
      <CityFog />

      {/* Golden Gate Bridge — bottom center, die-cut sticker style */}
      <div
        className="pointer-events-none absolute bottom-[-130px] left-1/2 w-[92%] max-w-[1100px] -translate-x-1/2 translate-y-[10%] opacity-90 max-md:bottom-[-40px] max-md:translate-y-0"
        style={{
          filter:
            "drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(1.5px 1.5px 0 #fff) drop-shadow(-1.5px 1.5px 0 #fff) drop-shadow(1.5px -1.5px 0 #fff) drop-shadow(-1.5px -1.5px 0 #fff) drop-shadow(0 6px 10px rgba(73,80,87,0.18))",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${basePath}/golden-gate-bridge.webp`}
          alt="Golden Gate Bridge illustration"
          className="h-auto w-full"
        />
      </div>

      {/* Centered headline */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 text-center">
        <div className="-mt-[160px]">
          <span
            className="mb-6 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium tracking-wide text-charcoal/60"
            style={{
              borderColor: "rgba(117,115,114,0.15)",
              backgroundColor: "rgba(255,255,255,0.55)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
            }}
          >
            <span className="size-1.5 rounded-full bg-sky" />
            Based in San Francisco
          </span>

          <h1 className="min-h-[2.4em] text-[2.7rem] font-extrabold leading-[1.2] tracking-[-1px] text-balance sm:text-[3.375rem] md:text-[4.05rem]" style={{ fontFamily: "var(--font-sora), ui-sans-serif, system-ui, sans-serif" }}>
            <TypewriterHeadline />
          </h1>

          <p className="mx-auto mt-[22px] max-w-[46ch] text-lg leading-relaxed text-charcoal/75 sm:text-xl">
            I&apos;m a systems thinker who designs for two sides at once, giving the
            business the reliability it runs on and the customer the simplicity they
            expect.
          </p>
        </div>

        {/* Scroll cue */}
        <a
          href="#work"
          className="absolute bottom-[20px] left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-charcoal/50 transition-colors hover:text-sky"
        >
          <span>Selected work</span>
          <span aria-hidden className="animate-bounce">↓</span>
        </a>
      </div>
    </section>
  );
}
