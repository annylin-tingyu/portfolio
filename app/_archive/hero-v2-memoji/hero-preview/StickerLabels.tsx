import Link from "next/link";

// ARCHIVE, hero version 2. Placeholder labels: confirm or swap before any real use.
// Positions are percentages of the wrapper (640px wide on desktop, full width on phones; the avatar sits in the middle).
// `sm` is the desktop position, `xs` is the phone position (omit `xs` to hide a sticker on phones).
// `tip` is the hover/focus card. Only facts already stated in the case studies go here.
// `align` says which edge of the sticker the card lines up with; `up` opens it above the sticker.
// Every tip opens as the same white card. A tip with a `slug` also gets a "Read the case study" link;
// one without it is extra detail for a tag that has no case study of its own.
export type Tip = { project: string; slug?: string; text: string };
export type Sticker = {
  label: string;
  bg: string;
  rotate: number;
  sm: string;
  xs?: string;
  align: "l" | "r";
  kind?: "count"; // the number inside the pill rolls 1, 2, 3, then the plus pops in
  up?: boolean;
  tip?: Tip;
};

const AUTO = { project: "Automatic Table Assignment", slug: "auto-table-assignment" };
const CRM = { project: "CRM Marketplace", slug: "crm-marketplace" };
const EVENT = { project: "AI Event Creation", slug: "ai-event-planning" };

export const STICKERS: Sticker[] = [
  {
    label: "Restaurant tech", bg: "#FFD84D", rotate: -7, sm: "left:3%;top:6%", xs: "left:3%;top:-21%", align: "l",
    tip: { ...AUTO, text: "A staff-facing reservation system used by 30+ restaurants." },
  },
  {
    label: "3+ years", bg: "#FF9EC4", rotate: 4, sm: "left:7%;top:38%", xs: "right:55%;top:4%", align: "l", kind: "count",
    tip: { project: "3+ years", text: "Designing B2B platforms and operational products, mostly for small business owners and frontline staff." },
  },
  {
    label: "Reservations", bg: "#7EE2B8", rotate: -4, sm: "left:2%;top:66%", align: "l", up: true,
    tip: { ...AUTO, text: "I designed the assignment rules, the state model and the override flow." },
  },
  {
    label: "Loyalty", bg: "#8BE0E8", rotate: -5, sm: "left:15%;top:-22%", align: "l",
    tip: { ...CRM, text: "A manual loyalty tool rebuilt to work for beauty, fitness, food, retail and fuel." },
  },
  {
    label: "B2B", bg: "#9CCBFF", rotate: 5, sm: "left:37%;top:-24%", xs: "right:61%;top:-7%", align: "l",
    tip: { ...AUTO, text: "Tools for the business side. Table Assignment and CRM Marketplace are both B2B." },
  },
  {
    label: "SaaS", bg: "#FFB27A", rotate: -6, sm: "left:55%;top:-36%", xs: "left:70%;top:-3%", align: "r",
    tip: { project: "SaaS", text: "Table Assignment and CRM Marketplace are both software that businesses run their day on." },
  },
  {
    label: "CRM", bg: "#C3A6FF", rotate: 6, sm: "left:77%;top:4%", xs: "left:79%;top:27%", align: "r",
    tip: { ...CRM, text: "A commerce layer for businesses that sell online and serve in person." },
  },
  {
    label: "Payments", bg: "#FF9EC4", rotate: -5, sm: "left:80%;top:33%", align: "r",
    tip: { project: "Payments", text: "Reservation deposits: taking a payment up front to hold a table." },
  },
  {
    label: "AI product design", bg: "#7EE2B8", rotate: 5, sm: "left:77%;top:64%", align: "r", up: true,
    tip: { ...EVENT, text: "30% fewer steps to plan an outing and 2× faster to the first suggestion." },
  },
];

const FIRST_DELAY_MS = 250; // tags start popping in almost as soon as the page lands (the headline is still typing)
const STAGGER_MS = 110;

const positionCss = STICKERS.map((s, i) => {
  const xs = s.xs ? `.st-${i}{${s.xs}}` : `.st-${i}{display:none}`;
  return `${xs}@media (min-width:640px){.st-${i}{display:block;${s.sm}}}`;
}).join("\n");

export function StickerLabels() {
  return (
    <>
      <style>{`
        ${positionCss}
        @keyframes sticker-pop {
          from { opacity: 0; transform: scale(0.3) rotate(calc(var(--r) - 25deg)); }
          to { opacity: 1; transform: scale(1) rotate(var(--r)); }
        }
        @keyframes sticker-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }

        /* "3+ years" tag: the number rolls 1, 2, 3 inside the pill like an odometer, then the plus pops in. */
        .odo { display: inline-block; height: 1em; overflow: hidden; vertical-align: bottom; line-height: 1; }
        .odo-col { display: flex; flex-direction: column; will-change: transform; animation: odo-roll 2.2s var(--odo-delay, 3900ms) both; }
        .odo-col i { display: block; height: 1em; font-style: normal; }
        .plus { display: inline-block; animation: plus-pop 420ms cubic-bezier(0.3, 1.6, 0.5, 1) var(--plus-delay, 6100ms) both; }
        @keyframes odo-roll {
          0%, 22% { transform: translateY(0); animation-timing-function: cubic-bezier(0.6, 0, 0.2, 1); }
          42%, 58% { transform: translateY(-33.3333%); animation-timing-function: cubic-bezier(0.6, 0, 0.2, 1); }
          78%, 100% { transform: translateY(-66.6667%); }
        }
        @keyframes plus-pop {
          from { opacity: 0; transform: scale(0.2) rotate(-40deg); }
          to { opacity: 1; transform: scale(1) rotate(0); }
        }
        /* Hover or keyboard focus: lift the sticker and open its fact card.
           (:focus-visible, not :focus-within, so a mouse click doesn't leave the card stuck open.) */
        .sticker.has-tip { pointer-events: auto; cursor: pointer; outline: none; }
        .sticker.has-tip:hover, .sticker.has-tip:focus-visible, .sticker.has-tip:has(:focus-visible) { z-index: 30; }
        .sticker.has-tip .sticker-inner { transition: scale 200ms cubic-bezier(0.3, 1.5, 0.5, 1), box-shadow 200ms ease; }
        .sticker.has-tip:hover .sticker-inner, .sticker.has-tip:focus-visible .sticker-inner, .sticker.has-tip:has(:focus-visible) .sticker-inner {
          scale: 1.1;
          box-shadow: 0 1px 0 rgba(17,17,17,0.06), 0 12px 24px rgba(17,17,17,0.2);
        }
        .tip {
          position: absolute; width: min(236px, calc(100vw - 2.5rem));
          opacity: 0; visibility: hidden; pointer-events: none;
          transform: translateY(var(--ty, -6px)) rotate(calc(var(--r) * -1));
          transition: opacity 180ms ease, transform 200ms cubic-bezier(0.3, 1.3, 0.5, 1), visibility 180ms;
        }
        .tip.below { top: 100%; padding-top: 12px; --ty: -6px; }
        .tip.above { bottom: 100%; padding-bottom: 12px; --ty: 6px; }
        .tip.al { left: 0; }
        .tip.ar { right: 0; }
        .sticker.has-tip:hover .tip, .sticker.has-tip:focus-visible .tip, .sticker.has-tip:has(:focus-visible) .tip {
          opacity: 1; visibility: visible; pointer-events: auto;
          transform: translateY(0) rotate(calc(var(--r) * -1));
        }
        @media (prefers-reduced-motion: reduce) {
          .sticker, .sticker-inner { animation: none !important; opacity: 1 !important; transform: rotate(var(--r)) !important; }
          .tip { transition: opacity 120ms ease; }
          .odo-col { animation: none !important; transform: translateY(-66.6667%) !important; }
          .plus { animation: none !important; opacity: 1 !important; }
        }
      `}</style>
      <ul aria-label="A quick look at my work" className="pointer-events-none absolute inset-0 m-0 list-none p-0">
        {STICKERS.map((s, i) => (
          <li
            key={s.label}
            tabIndex={s.tip ? 0 : undefined}
            className={`sticker st-${i} absolute w-max${s.tip ? " has-tip" : ""}`}
            style={{
              ["--r" as string]: `${s.rotate}deg`,
              transform: `rotate(${s.rotate}deg)`,
              animation: `sticker-pop 520ms cubic-bezier(0.3, 1.5, 0.5, 1) ${FIRST_DELAY_MS + i * STAGGER_MS}ms both`,
            }}
          >
            <span
              className="sticker-inner block whitespace-nowrap rounded-full px-3.5 py-1.5 text-[0.95rem] font-extrabold leading-none tracking-tight text-[#111] sm:px-4 sm:py-2 sm:text-base"
              style={{
                backgroundColor: s.bg,
                border: "3px solid #fff",
                boxShadow: "0 1px 0 rgba(17,17,17,0.06), 0 8px 18px rgba(17,17,17,0.14)",
                animation: `sticker-float ${3.6 + (i % 3) * 0.5}s ease-in-out ${FIRST_DELAY_MS + 700 + i * STAGGER_MS}ms infinite`,
                ["--odo-delay" as string]: `${FIRST_DELAY_MS + i * STAGGER_MS + 500}ms`,
                ["--plus-delay" as string]: `${FIRST_DELAY_MS + i * STAGGER_MS + 2700}ms`,
              }}
            >
              {s.kind === "count" ? (
                <>
                  <span className="sr-only">{s.label}</span>
                  <span aria-hidden>
                    <span className="odo">
                      <span className="odo-col">
                        <i>1</i>
                        <i>2</i>
                        <i>3</i>
                      </span>
                    </span>
                    <span className="plus">+</span> years
                  </span>
                </>
              ) : (
                s.label
              )}
            </span>

            {s.tip && (
              <div className={`tip ${s.up ? "above" : "below"} ${s.align === "l" ? "al" : "ar"}`}>
                <div
                  className="rounded-2xl bg-white p-3.5 text-left"
                  style={{
                    border: "1px solid rgba(17,17,17,0.08)",
                    boxShadow: "0 2px 0 rgba(17,17,17,0.03), 0 16px 34px rgba(17,17,17,0.16)",
                  }}
                >
                  <p className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-charcoal/55">
                    <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: s.bg }} />
                    {s.tip.project}
                  </p>
                  <p className="mt-1.5 text-[0.9rem] font-medium leading-snug text-[#111]">{s.tip.text}</p>
                  {s.tip.slug && (
                    <Link
                      href={`/projects/${s.tip.slug}`}
                      className="mt-2.5 inline-block text-[0.8rem] font-semibold text-[#2f6fed] underline-offset-4 hover:underline"
                    >
                      Read the case study →
                    </Link>
                  )}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
