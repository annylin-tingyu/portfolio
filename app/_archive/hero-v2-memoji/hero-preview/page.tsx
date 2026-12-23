import { TypewriterHeadline } from "@/components/city/TypewriterHeadline";
import { StickerLabels } from "./StickerLabels";
import { HeroAvatar } from "./HeroAvatar";

// ARCHIVE, hero version 2 (the waving Memoji). Archived, see app/_archive/README.md.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function HeroPreview() {
  return (
    <div style={{ fontFamily: "var(--font-manrope), ui-sans-serif, system-ui, sans-serif" }}>
      <section className="relative flex min-h-[calc(100vh-67px)] flex-col items-center bg-white px-6 pt-12 text-center text-charcoal sm:pt-16">
        <span
          className="mb-6 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium tracking-wide text-charcoal/60"
          style={{ borderColor: "rgba(117,115,114,0.15)", backgroundColor: "rgba(255,255,255,0.55)" }}
        >
          <span className="size-1.5 rounded-full bg-sky" />
          Based in San Francisco
        </span>

        <h1
          className="min-h-[2.4em] max-w-4xl text-[2.7rem] font-extrabold leading-[1.2] tracking-[-1px] text-balance sm:text-[3.375rem] md:text-[4.05rem]"
          style={{ fontFamily: "var(--font-sora), ui-sans-serif, system-ui, sans-serif" }}
        >
          <TypewriterHeadline />
        </h1>

        <p className="mx-auto mt-[22px] max-w-[46ch] text-lg leading-relaxed text-charcoal/75 sm:text-xl">
          I&apos;m a systems thinker who designs for two sides at once, giving the business the
          reliability it runs on and the customer the simplicity they expect.
        </p>

        {/* Small waving avatar, centered horizontally and sitting at the bottom of the hero, so the clip's waist cut-off meets the section edge. */}
        <div className="flex flex-1 flex-col items-center justify-end pt-8">
          <div className="relative mt-8 w-[min(640px,calc(100vw-3rem))] sm:mt-0">
            <HeroAvatar
              src={`${basePath}/hero-preview/memoji-mp4.webp`}
              alt="Anny waving hello"
              className="w-[min(300px,72vw)]"
            />
            <StickerLabels />
          </div>
        </div>
      </section>
    </div>
  );
}
