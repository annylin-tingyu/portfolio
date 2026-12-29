import Link from "next/link";
import { HERO_TAGS as TAGS } from "./heroTags";

// The paper-collage hero stage on the home page. Design size is 640 x 480 (CollageScale shrinks it to fit).
// Layers, back to front: bridge, fog and grass hill (scene), props, seated body cut-out (with laptop), head cut-out, tag pills.
// Tags, card text and the count-up numbers live in ./heroTags. The flags (showWindow, props, fog, ...) keep the older
// collage looks renderable, see app/_archive/hero-v3-collage.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// The little "ding!" spark that pops once a number finishes counting.
function Spark() {
  return (
    <svg aria-hidden className="spark" width="22" height="22" viewBox="0 0 24 24">
      <path d="M11 3 L13.2 9.6 L19.8 11.8 L13.2 14 L11 20.6 L8.8 14 L2.2 11.8 L8.8 9.6 Z" fill="#FFD84D" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M20 3.2 L20.9 5.6 L23.3 6.5 L20.9 7.4 L20 9.8 L19.1 7.4 L16.7 6.5 L19.1 5.6 Z" fill="#fff" stroke="#111" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

// Pill positions in the 640 x 480 stage. `up` opens the hover card above the pill, `al`/`ar` aligns it to the pill's left/right edge.
// On small laptops the labels keep a 13px minimum, so they grow relative to the stage. `gx`/`gy` move one apart from its
// neighbours in step with that growth (the full shift per 100% growth); on large screens they have no effect.
const PILL: Record<string, { x: number; y: number; r: number; up?: boolean; align: "l" | "r"; gx?: number; gy?: number }> = {
  "Restaurant tech": { x: 104, y: 10, r: -4, align: "l" },
  Rewards: { x: 270, y: 2, r: 3, align: "l" },
  "B2B SaaS": { x: 380, y: 10, r: -3, align: "r" },
  "3+ years": { x: 6, y: 140, r: 4, align: "l" },
  CRM: { x: 560, y: 144, r: -5, align: "r" },
  "Agentic design": { x: 436, y: 436, r: 3, up: true, align: "r" },
  Scheduling: { x: 24, y: 298, r: -4, align: "l" },
  Payments: { x: 24, y: 350, r: -4, align: "l" },
};

// Scene layout: pills keep clear of the bridge towers (towers sit near x 40-90 and x 555-605, y 100-375).
const PILL_SCENE: typeof PILL = {
  ...PILL,
  "3+ years": { x: 34, y: 46, r: 4, align: "l", gx: -138 },
  "Restaurant tech": { x: 158, y: 8, r: -4, align: "l", gx: -40 },
  Rewards: { x: 376, y: -4, r: 3, align: "l", gx: 42 },
  "B2B SaaS": { x: 508, y: 24, r: -3, align: "r", gx: 126 },
  CRM: { x: 440, y: 108, r: 4, align: "r" },
  "Startup experience": { x: 548, y: 384, r: -5, up: true, align: "r", gy: -55 },
  Scheduling: { x: -10, y: 392, r: -4, up: true, align: "l", gy: -18 },
  Payments: { x: 50, y: 446, r: -4, up: true, align: "l" },
};

// Phones only (below 640px): the labels are relatively larger there, so they form a mirrored ring around her instead,
// three across the top and three rows down each side, the lower ones overlapping the bridge a little.
// `x` is the pill's left edge, or its right edge with from "right", or its middle with from "center".
// Phones show about 45 units past each side of the stage.
const PILL_PHONE: Record<string, { x: number; y: number; from?: "right" | "center" }> = {
  "Restaurant tech": { x: -4, y: 18 },
  Rewards: { x: 320, y: -6, from: "center" },
  "B2B SaaS": { x: 644, y: 18, from: "right" },
  "3+ years": { x: -30, y: 136 },
  CRM: { x: 670, y: 136, from: "right" },
  Scheduling: { x: -30, y: 270 },
  "Startup experience": { x: 670, y: 270, from: "right" },
  Payments: { x: -12, y: 396 },
  "Agentic design": { x: 652, y: 396, from: "right" },
};

// How much larger than its 15px design size a label is drawn: 0 until the stage is scaled below 13/15.
const GROWTH = "max(0, 13 / 15 / var(--s, 1) - 1)";

// Whole figure (body + head) scale, anchored at her feet so she stays seated on the hill.
const FIGURE_SCALE = 0.92;

const FIRST_DELAY_MS = 250;
const STAGGER_MS = 110;

const CURSOR = (
  <svg aria-hidden width="15" height="21" viewBox="0 0 15 21" className="pointer-events-none absolute -bottom-[15px] -right-[7px]">
    <polygon points="1,1 1,17 5,13 8,20 11,19 8,12 13,12" fill="#111" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

// Scroll burst: every flying item moves away from the stage centre as `--p` (set by ExplodeOnScroll) goes 0 to 1.
// Items leave sideways (left half goes left, right half goes right) with only a slight vertical drift, so they never
// sweep up across the headline or down into the torn edge.
const CENTER = { x: 320, y: 250 };
function flyVars(cx: number, _cy: number, k: number, spin: number): React.CSSProperties {
  const side = cx <= CENTER.x ? -1 : 1;
  const dx = side * 560 * k;
  const dy = 0; // purely horizontal: nothing rises into the text or sinks into the torn edge
  return {
    ["--dx" as string]: `${Math.round(dx)}px`,
    ["--dy" as string]: `${Math.round(dy)}px`,
    ["--rot" as string]: `${side * spin * 35}deg`,
  };
}
function Fly({ cx, cy, k = 1, spin = 1, children }: { cx: number; cy: number; k?: number; spin?: number; children: React.ReactNode }) {
  return (
    <div className="fly pointer-events-none absolute inset-0" style={{ ...flyVars(cx, cy, k, spin), transformOrigin: `${cx}px ${cy}px` }}>
      {children}
    </div>
  );
}

const STICKER_FILTER =
  "drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(0 6px 10px rgba(40,60,100,0.25))";

const TUFTS: [number, number][] = [[-260, 436], [-150, 462], [-40, 446], [60, 470], [110, 430], [540, 428], [600, 468], [690, 440], [790, 462], [900, 432], [-420, 452], [1040, 450]];

export function CollageStage({ showWindow = true, sticker = false, fog = false, scene = false, props = true }: { showWindow?: boolean; sticker?: boolean; fog?: boolean; scene?: boolean; props?: boolean }) {
  return (
    <>
      <style>{`
        .collage * { box-sizing: border-box; }
        @keyframes sticker-pop {
          from { opacity: 0; transform: scale(0.3) rotate(calc(var(--r) - 25deg)); }
          to { opacity: 1; transform: scale(1) rotate(var(--r)); }
        }
        /* Stop-motion jitter: three discrete poses, about 8 frames per second. */
        @keyframes jit {
          0% { rotate: 0deg; translate: 0 0; }
          33% { rotate: 1.4deg; translate: 1px -1px; }
          66% { rotate: -1.1deg; translate: -1px 1px; }
          100% { rotate: 0deg; translate: 0 0; }
        }
        @keyframes head-wobble {
          0% { rotate: -1.6deg; translate: 0 0; }
          40% { rotate: 1.2deg; translate: 1px -1px; }
          75% { rotate: -0.4deg; translate: 0 -2px; }
          100% { rotate: -1.6deg; translate: 0 0; }
        }
        /* Labels get a softer, slower wobble than the props: about half the tilt and shift, 0.75s per loop. */
        @keyframes pill-jit {
          0% { rotate: 0deg; translate: 0 0; }
          33% { rotate: 0.6deg; translate: 0.4px -0.5px; }
          66% { rotate: -0.5deg; translate: -0.4px 0.5px; }
          100% { rotate: 0deg; translate: 0 0; }
        }
        /* Fog around the bridge: slow side-to-side drift, two layers in opposite directions. */
        @keyframes bridge-fog-a { from { translate: -60px 0; } to { translate: 60px 0; } }
        @keyframes bridge-fog-b { from { translate: 70px 0; } to { translate: -70px 0; } }
        .bridge-fog-a { animation: bridge-fog-a 17s ease-in-out infinite alternate; }
        .bridge-fog-b { animation: bridge-fog-b 23s ease-in-out infinite alternate; }
        .jit { animation: jit 0.45s steps(1, end) infinite; }
        .pill.jit { animation: pill-jit 0.75s steps(1, end) infinite; }
        .head { animation: head-wobble 1.1s steps(1, end) infinite; }
        .collage:has(.has-tip:focus-visible) .jit, .collage:has(.has-tip[data-open]) .jit,
        .collage:has(.has-tip:focus-visible) .head, .collage:has(.has-tip[data-open]) .head { animation-play-state: paused; }
        @media (hover: hover) { .collage:has(.has-tip:hover) .jit, .collage:has(.has-tip:hover) .head { animation-play-state: paused; } }

        .fly {
          translate: calc(var(--dx, 0px) * var(--p, 0)) calc(var(--dy, 0px) * var(--p, 0));
          rotate: calc(var(--rot, 0deg) * var(--p, 0));
          scale: calc(1 - 0.4 * var(--p, 0));
          opacity: calc(1 - 1.25 * var(--p, 0));
        }
        [data-away] .sticker.has-tip { pointer-events: none !important; }
        [data-away] .tip { opacity: 0 !important; visibility: hidden !important; }
        @media (prefers-reduced-motion: reduce) { .fly { translate: none; rotate: none; scale: none; opacity: 1; } }
        .odo { display: inline-block; height: 1em; overflow: hidden; vertical-align: bottom; line-height: 1; }
        .odo-col { display: flex; flex-direction: column; will-change: transform; animation: odo-roll 2.2s var(--odo-delay, 3900ms) both; }
        .odo-col i { display: block; height: 1em; font-style: normal; }
        .plus { display: inline-block; animation: plus-pop 420ms cubic-bezier(0.3, 1.6, 0.5, 1) var(--plus-delay, 6100ms) both; }
        @keyframes odo-roll {
          0%, 22% { transform: translateY(0); animation-timing-function: cubic-bezier(0.6, 0, 0.2, 1); }
          42%, 58% { transform: translateY(-33.3333%); animation-timing-function: cubic-bezier(0.6, 0, 0.2, 1); }
          78%, 100% { transform: translateY(-66.6667%); }
        }
        @keyframes plus-pop { from { opacity: 0; transform: scale(0.2) rotate(-40deg); } to { opacity: 1; transform: scale(1) rotate(0); } }

        .sticker.has-tip { pointer-events: auto; cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; }
        .sticker.has-tip:focus-visible, .sticker.has-tip:has(:focus-visible), .sticker.has-tip[data-open] { z-index: 30; }
        @media (hover: hover) { .sticker.has-tip:hover { z-index: 30; } }
        .sticker.has-tip .pill { transition: scale 200ms cubic-bezier(0.3, 1.5, 0.5, 1); }
        .sticker.has-tip:focus-visible .pill, .sticker.has-tip:has(:focus-visible) .pill, .sticker.has-tip[data-open] .pill { scale: 1.08; }
        @media (hover: hover) { .sticker.has-tip:hover .pill { scale: 1.08; } }
        /* --k grows the card when the stage is scaled down (small laptops) so its text stays about 12px on screen. */
        .pinned { left: var(--x); top: var(--y); }
        @media (max-width: 639px) {
          .pinned { left: var(--phone-left, var(--x)); right: var(--phone-right, auto); top: var(--phone-top, var(--y)); translate: var(--phone-shift, none); }
          .pill { --floor: 11.5px; }
        }
        .tip {
          --k: max(1, calc(0.85 / var(--s, 1)));
          position: absolute; width: calc(236px * var(--k));
          opacity: 0; visibility: hidden; pointer-events: none;
          transform: translateY(var(--ty, -6px)) rotate(calc(var(--r) * -1));
          transition: opacity 180ms ease, transform 200ms cubic-bezier(0.3, 1.3, 0.5, 1), visibility 180ms;
        }
        .tip.below { top: 100%; padding-top: 16px; --ty: -6px; }
        .tip.above { bottom: 100%; padding-bottom: 16px; --ty: 6px; }
        .tip.al { left: 0; }
        .tip.ar { right: 0; }

        /* Impact numbers: count up each time a card opens (hover, keyboard focus or a tap), then a spark pops. */
        @property --n { syntax: "<integer>"; initial-value: 0; inherits: false; }
        .stat-num { --n: var(--to); counter-reset: statn var(--n); font-variant-numeric: tabular-nums; }
        .stat-num::before { content: counter(statn); }
        @keyframes stat-count { from { --n: var(--from, 0); } to { --n: var(--to); } }
        @keyframes stat-bump { 0% { scale: 1; } 45% { scale: 1.1; } 100% { scale: 1; } }
        @keyframes spark-ding {
          0% { opacity: 0; scale: 0.2; rotate: -35deg; }
          55% { opacity: 1; scale: 1.3; rotate: 10deg; }
          100% { opacity: 1; scale: 1; rotate: 0deg; }
        }
        .spark { position: absolute; right: -19px; top: -11px; opacity: 0; overflow: visible; pointer-events: none; }
        .sticker.has-tip:focus-visible .stat-num, .sticker.has-tip:has(:focus-visible) .stat-num, .sticker.has-tip[data-open] .stat-num {
          animation: stat-count 900ms cubic-bezier(0.2, 0.7, 0.3, 1) calc(200ms + var(--sd, 0ms)) both;
        }
        @media (hover: hover) { .sticker.has-tip:hover .stat-num {
          animation: stat-count 900ms cubic-bezier(0.2, 0.7, 0.3, 1) calc(200ms + var(--sd, 0ms)) both;
        } }
        .sticker.has-tip:focus-visible .stat-big, .sticker.has-tip:has(:focus-visible) .stat-big, .sticker.has-tip[data-open] .stat-big {
          animation: stat-bump 360ms ease-out calc(1050ms + var(--sd, 0ms)) both;
        }
        @media (hover: hover) { .sticker.has-tip:hover .stat-big {
          animation: stat-bump 360ms ease-out calc(1050ms + var(--sd, 0ms)) both;
        } }
        .sticker.has-tip:focus-visible .spark, .sticker.has-tip:has(:focus-visible) .spark, .sticker.has-tip[data-open] .spark {
          animation: spark-ding 560ms cubic-bezier(0.3, 1.6, 0.5, 1) calc(1050ms + var(--sd, 0ms)) both;
        }
        @media (hover: hover) { .sticker.has-tip:hover .spark {
          animation: spark-ding 560ms cubic-bezier(0.3, 1.6, 0.5, 1) calc(1050ms + var(--sd, 0ms)) both;
        } }
        @media (prefers-reduced-motion: reduce) {
          .stat-num, .stat-big { animation: none !important; }
          .spark { animation: none !important; opacity: 1; }
        }
        .sticker.has-tip:focus-visible .tip, .sticker.has-tip:has(:focus-visible) .tip, .sticker.has-tip[data-open] .tip {
          opacity: 1; visibility: visible; pointer-events: auto; transform: translateY(0) rotate(calc(var(--r) * -1));
        }
        @media (hover: hover) { .sticker.has-tip:hover .tip {
          opacity: 1; visibility: visible; pointer-events: auto; transform: translateY(0) rotate(calc(var(--r) * -1));
        } }
        .proj { transition: translate 220ms cubic-bezier(0.3, 1.4, 0.5, 1); }
        .proj:hover { translate: 0 -4px; }
        @media (prefers-reduced-motion: reduce) {
          .sticker { animation: none !important; opacity: 1 !important; transform: rotate(var(--r)) !important; }
          .jit, .head, .bridge-fog-a, .bridge-fog-b { animation: none !important; }
          .tip { transition: opacity 120ms ease; }
          .odo-col { animation: none !important; transform: translateY(-66.6667%) !important; }
          .plus { animation: none !important; opacity: 1 !important; }
        }
      `}</style>

      <div className="collage relative text-left" style={{ width: 640, height: 480 }}>
        {/* scene, back: Golden Gate Bridge (die-cut sticker) and a grass hill whose crest hides the tower bases */}
        {scene && (
          <>
            <div
              aria-hidden
              className="pointer-events-none absolute opacity-90"
              style={{
                left: -230, top: -115, width: 1100,
                filter:
                  "drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(0 6px 10px rgba(73,80,87,0.18))",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${basePath}/golden-gate-bridge.webp`} alt="" draggable={false} className="block h-auto w-full" />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              aria-hidden
              src={`${basePath}/cloud.avif`}
              alt=""
              draggable={false}
              className="bridge-fog-a pointer-events-none absolute select-none"
              style={{ left: -120, top: 160, width: 880, height: "auto", opacity: 0.9, filter: "blur(1.5px)" }}
            />
            {/* second, mirrored layer drifting the other way so the mist keeps shifting around the towers */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              aria-hidden
              src={`${basePath}/cloud.avif`}
              alt=""
              draggable={false}
              className="bridge-fog-b pointer-events-none absolute select-none"
              style={{ left: -40, top: 200, width: 720, height: "auto", opacity: 0.75, filter: "blur(2px)", scale: "-1 1" }}
            />
            <svg
              aria-hidden
              className="pointer-events-none absolute"
              style={{ left: -1700, top: 300, width: 4040, height: 420, filter: "drop-shadow(0 -3px 5px rgba(40,70,40,0.22))" }}
              viewBox="-1700 300 4040 420"
            >
              <defs>
                <linearGradient id="hill-g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#a4e27f" />
                  <stop offset="1" stopColor="#6cc15c" />
                </linearGradient>
              </defs>
              <path d="M-1700 720 V478 C-1100 478 -380 372 320 372 C1020 372 1740 478 2340 478 V720 Z" fill="url(#hill-g)" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
              {TUFTS.map(([x, y]) => (
                <path key={`${x}-${y}`} d={`M${x} ${y} l-5 -10 M${x} ${y} l0 -13 M${x} ${y} l5 -10`} stroke="#4aa148" strokeWidth="2.6" strokeLinecap="round" fill="none" />
              ))}
            </svg>
          </>
        )}
        {/* pink browser window */}
        {showWindow && (
        <div
          aria-hidden
          className="absolute overflow-hidden rounded-md"
          style={{
            left: 40, top: 132, width: 560, height: 288,
            border: "1.5px solid #b99be6",
            background:
              "linear-gradient(rgba(255,255,255,0.32) 1px, transparent 1px) 0 0 / 28px 28px, linear-gradient(90deg, rgba(255,255,255,0.32) 1px, transparent 1px) 0 0 / 28px 28px, linear-gradient(180deg, #f7a3eb 0%, #fcc7f5 100%)",
          }}
        >
          <div className="flex h-[22px] items-center gap-1.5 px-2" style={{ background: "#d6c4f4", borderBottom: "1.5px solid #b99be6" }}>
            <span className="text-[11px] leading-none text-[#6a4fa3]">←</span>
            <span className="text-[11px] leading-none text-[#6a4fa3]">→</span>
            <span className="ml-1 h-[10px] w-[120px] rounded-[2px] bg-white/70" />
            <span className="ml-auto size-[9px] border border-[#6a4fa3]/70" />
            <span className="size-[9px] border border-[#6a4fa3]/70" />
          </div>
        </div>
        )}

        {/* design-tool props inside the window (kept light: swatches, tool palette, comment) */}
{props && (
<>
<Fly cx={129} cy={221} k={1.0} spin={1}>
        <div aria-hidden className="jit absolute flex items-center gap-1.5 rounded-full px-2.5 py-1.5" style={{ left: 70, top: 204, background: "#fff", border: "2px solid #111", boxShadow: "2px 3px 0 #111", animationDelay: "-0.1s" }}>
          {["#ff9ec4", "#ffd84d", "#7ee2b8", "#9ccbff"].map((c) => (
            <span key={c} className="size-[18px] rounded-full" style={{ background: c, border: "2px solid #111" }} />
          ))}
        </div>
        </Fly>
<Fly cx={557} cy={220} k={1.1} spin={-1}>
        <svg aria-hidden className="jit absolute" style={{ left: 526, top: 176, animationDelay: "-0.25s" }} width="62" height="88" viewBox="0 0 62 88" fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="56" height="82" rx="5" fill="#fff" />
          <line x1="31" y1="3" x2="31" y2="85" strokeWidth="1.2" />
          <line x1="3" y1="31" x2="59" y2="31" strokeWidth="1.2" />
          <line x1="3" y1="58" x2="59" y2="58" strokeWidth="1.2" />
          <polygon points="11,10 11,25 15,21 18,27 21,25 18,19 23,19" fill="#111" />
          <path d="M39 26 l4 -12 l8 -2 l-2 8 z" />
          <path d="M11 38 h14 M18 38 v14" />
          <rect x="38" y="38" width="14" height="14" rx="2" />
          <circle cx="19" cy="68" r="6" />
          <line x1="23.5" y1="72.5" x2="28" y2="77" />
          <circle cx="40" cy="70" r="1.2" fill="#111" /><circle cx="46" cy="70" r="1.2" fill="#111" /><circle cx="52" cy="70" r="1.2" fill="#111" />
        </svg>
        </Fly>
<Fly cx={518} cy={353} k={1.0} spin={1}>
        <svg aria-hidden className="jit absolute" style={{ left: 480, top: 322, animationDelay: "-0.3s" }} width="76" height="62" viewBox="0 0 76 62" fill="none" stroke="#111" strokeWidth="2" strokeLinejoin="round">
          <path d="M8 4 h56 a6 6 0 0 1 6 6 v28 a6 6 0 0 1 -6 6 h-30 l-12 12 v-12 h-14 a6 6 0 0 1 -6 -6 v-28 a6 6 0 0 1 6 -6 z" fill="#fff" />
          <path d="M38 34 c-10 -7 -14 -11 -14 -16 a7 7 0 0 1 14 -2 a7 7 0 0 1 14 2 c0 5 -4 9 -14 16 z" fill="#ff9ec4" />
        </svg>
        </Fly>

        {/* UI props */}
<Fly cx={112} cy={361} k={1.0} spin={-1}>
        <div aria-hidden className="jit absolute" style={{ left: 60, top: 354, width: 104, height: 14, borderRadius: 7, background: "#fff", border: "2px solid #111", boxShadow: "2px 3px 0 #111" }}>
          <span className="absolute -top-[5px] size-[20px] rounded-full" style={{ left: 28, background: "#8d83c4", border: "2px solid #111" }} />
        </div>
        </Fly>
</>
)}

        {/* Full seated figure, generated body with the laptop included. Static. */}
        {/* Head canvas is 1182 wide shown at 250px (scale 0.2115); body canvas is 960 wide shown at 357px (scale 0.372). */}
        {/* The neck anchor (head 590,905 / body 493,452) sits at stage (320, 241) so the head meets the collar. */}
        {/* sticker=true gives the whole figure (body + head together) the same white die-cut outline as the bridge */}
        <div className="absolute inset-0" style={{ transform: `scale(${FIGURE_SCALE})`, transformOrigin: "320px 440px", ...(sticker ? { filter: STICKER_FILTER } : {}) }}>
        <img
          src={`${basePath}/hero/body.webp`}
          alt="Anny"
          draggable={false}
          className="absolute select-none"
          style={{ left: 136.6, top: 72.9, width: 357, height: "auto" }}
        />

        {/* head: separate cut-out, the only layer that moves; it wobbles around the neck. Hair tips overlap the laptop. */}
        <img
          src={`${basePath}/hero/head.webp`}
          alt=""
          aria-hidden
          draggable={false}
          className="head absolute select-none"
          style={{ left: 195.2, top: 49.6, width: 250, height: "auto", transformOrigin: "50% 68%" }}
        />
        </div>

        {/* fog bank at her feet: hides the faded legs and ties her to the bridge's fog */}
        {fog && (
          <Fly cx={320} cy={440} k={0.7} spin={0}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              aria-hidden
              src={`${basePath}/cloud.avif`}
              alt=""
              draggable={false}
              className="absolute select-none"
              style={{ left: 40, top: 408, width: 560, height: "auto", opacity: 0.95, filter: "blur(1.5px)" }}
            />
          </Fly>
        )}

        {!scene && (
<>
{/* "See my work" call to action */}
<Fly cx={scene ? 548 : 72} cy={scene ? 76 : 85} k={1.0} spin={1}>
        <Link
          href="#work"
          className="jit pointer-events-auto absolute z-20 rounded-full px-3.5 py-1.5 text-[13px] font-extrabold leading-none text-white no-underline"
          style={{ left: scene ? 508 : 24, top: scene ? 62 : 74, background: "#111", boxShadow: "2px 3px 0 rgba(17,17,17,0.35)" }}
        >
          See my work
          {CURSOR}
        </Link>
        </Fly>
</>
)}

        {/* tag pills with hover cards */}
        <ul aria-label="A quick look at my work" className="pointer-events-none absolute inset-0 z-20 m-0 list-none p-0">
          {TAGS.map((s, i) => {
            const p = (scene ? PILL_SCENE : PILL)[s.label];
            if (!p) return null;
            const phone = scene ? PILL_PHONE[s.label] : undefined;
            return (
              <li
                key={s.label}
                tabIndex={s.tip ? 0 : undefined}
                className={`sticker pinned absolute w-max${s.tip ? " has-tip" : ""}`}
                style={{
                  // Positions go through variables so the phone ones can take over in CSS (.pinned).
                  ["--x" as string]: `calc(${p.x}px + ${p.gx ?? 0}px * ${GROWTH})`,
                  ["--y" as string]: `calc(${p.y}px + ${p.gy ?? 0}px * ${GROWTH})`,
                  ...(phone && {
                    ["--phone-left" as string]: phone.from === "right" ? "auto" : `${phone.x}px`,
                    ["--phone-right" as string]: phone.from === "right" ? `${640 - phone.x}px` : "auto",
                    ["--phone-top" as string]: `${phone.y}px`,
                    ["--phone-shift" as string]: phone.from === "center" ? "-50% 0" : "none",
                  }),
                  ["--r" as string]: `${p.r}deg`,
                  transform: `rotate(${p.r}deg)`,
                  animation: `sticker-pop 520ms cubic-bezier(0.3, 1.5, 0.5, 1) ${FIRST_DELAY_MS + i * STAGGER_MS}ms both`,
                }}
              >
                <div className="fly" style={flyVars(p.x + 48, p.y + 14, 0.8 + ((i * 37) % 6) / 10, i % 2 ? 1 : -1)}>
                <span
                  className="pill jit relative block whitespace-nowrap rounded-full px-[0.93em] py-[0.47em] font-extrabold leading-none tracking-tight text-[#111]"
                  style={{
                    // Design size is 15px, but never let the label render below ~13px on screen (small laptops scale the stage down).
                    // Phones keep 11.5px (--floor is set in the style block above), which is what fits around her there.
                    fontSize: "max(15px, calc(var(--floor, 13px) / var(--s, 1)))",
                    background: "#fff",
                    border: "2.5px solid #111",
                    boxShadow: "2px 3px 0 #111",
                    animationDelay: `${-(i % 4) * 0.11}s`,
                    ["--odo-delay" as string]: `${FIRST_DELAY_MS + i * STAGGER_MS + 500}ms`,
                    ["--plus-delay" as string]: `${FIRST_DELAY_MS + i * STAGGER_MS + 2700}ms`,
                  }}
                >
                  <span aria-hidden className="mr-[0.4em] inline-block size-[0.6em] rounded-full align-[0.07em]" style={{ background: s.bg, border: "1.5px solid #111" }} />
                  {s.kind === "count" ? (
                    <>
                      <span className="sr-only">{s.label}</span>
                      <span aria-hidden>
                        <span className="odo"><span className="odo-col"><i>1</i><i>2</i><i>3</i></span></span>
                        <span className="plus">+</span> years
                      </span>
                    </>
                  ) : (
                    s.label
                  )}
                  {CURSOR}
                </span>

                {s.tip && (
                  <div className={`tip ${p.up ? "above" : "below"} ${p.align === "l" ? "al" : "ar"}`}>
                    <div
                      className="rounded-2xl bg-white p-3.5 text-left"
                      style={{ zoom: "var(--k)", border: "1px solid rgba(17,17,17,0.08)", boxShadow: "0 2px 0 rgba(17,17,17,0.03), 0 16px 34px rgba(17,17,17,0.16)" }}
                    >
                      <p className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-charcoal/55">
                        <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: s.bg }} />
                        {s.tip.project}
                      </p>
                      <p className="mt-1.5 text-[0.9rem] font-medium leading-snug text-[#111]">{s.tip.text}</p>
                      {s.stats && (
                        <div className="mt-2.5 flex gap-5 border-t border-[#111]/10 pt-2.5">
                          {s.stats.map((st, k) => {
                            const full = `${st.prefix ?? ""}${st.to}${st.to2 != null ? `–${st.to2}` : ""}${st.suffix ?? ""}`;
                            return (
                              <div key={st.label} className={(s.stats?.length ?? 0) > 1 ? "max-w-[9.5rem]" : undefined} style={{ ["--sd" as string]: `${k * 160}ms` }}>
                                <span className="sr-only">{`${full} ${st.label}`}</span>
                                <p aria-hidden className="stat-big relative inline-block text-[1.6rem] font-extrabold leading-none tracking-tight text-[#111]">
                                  {st.prefix}
                                  <span className="stat-num" style={{ ["--to" as string]: st.to, ["--from" as string]: st.from ?? 0 }} />
                                  {st.to2 != null && (
                                    <>
                                      –<span className="stat-num" style={{ ["--to" as string]: st.to2, ["--from" as string]: 0 }} />
                                    </>
                                  )}
                                  {st.suffix}
                                  <Spark />
                                </p>
                                <p aria-hidden className="mt-1 text-[0.72rem] font-semibold leading-tight text-charcoal/60">{st.label}</p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
