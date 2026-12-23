"use client";

// ARCHIVE, hero version 2. As you scroll from the hero into Work, each sticker
// leaves the avatar and lands on the project card it belongs to (the two general
// ones, "3+ years" and "SaaS", land either side of the "Work" heading).
// Archived, see app/_archive/README.md.

import { useEffect, useRef } from "react";
import { STICKERS } from "../hero-preview/StickerLabels";

// Which card each sticker lands on. "heading-l" / "heading-r" flank the Work heading.
const TARGETS: Record<string, string> = {
  "Restaurant tech": "auto-table-assignment",
  Reservations: "auto-table-assignment",
  B2B: "auto-table-assignment",
  Loyalty: "crm-marketplace",
  CRM: "crm-marketplace",
  Payments: "crm-marketplace",
  "AI product design": "ai-event-planning",
  "3+ years": "heading-l",
  SaaS: "heading-r",
};

// Where along a card's top edge the stickers settle (fractions of the card width).
const SLOT_X = [0.5, 0.69, 0.88];

type Geo = {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  r0: number;
  r1: number;
  sStart: number;
  sEnd: number;
  arc: number;
};

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}
function ease(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function FlyingStickers() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const elRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = wrap.parentElement as HTMLElement;
    const hero = root.querySelector<HTMLElement>('ul[aria-label="A quick look at my work"]');
    if (!hero) return;
    const heroItems = Array.from(hero.querySelectorAll<HTMLElement>("li"));

    let geo: (Geo | null)[] = [];
    let raf = 0;

    const measure = () => {
      const base = wrap.getBoundingClientRect();
      const vh = window.innerHeight;
      const rel = (r: DOMRect) => ({ left: r.left - base.left, top: r.top - base.top, w: r.width, h: r.height });
      const perCard: Record<string, number> = {};
      const word = root.querySelector<HTMLElement>("[data-work-word]");
      const wordRect = word ? rel(word.getBoundingClientRect()) : null;

      geo = STICKERS.map((s, i) => {
        const src = heroItems[i];
        const el = elRefs.current[i];
        if (!src || !el) return null;
        const sr = rel(src.getBoundingClientRect());
        if (sr.w === 0) return null; // hidden on this screen size
        const w = el.offsetWidth;
        const target = TARGETS[s.label];
        let x1: number;
        let y1: number;
        let ctop: number;
        if (target === "heading-l" || target === "heading-r") {
          if (!wordRect) return null;
          y1 = wordRect.top + wordRect.h / 2;
          x1 = target === "heading-l" ? wordRect.left - 28 - w / 2 : wordRect.left + wordRect.w + 28 + w / 2;
          ctop = wordRect.top;
        } else {
          const card = root.querySelector<HTMLElement>(`[data-card="${target}"]`);
          if (!card) return null;
          const cr = rel(card.getBoundingClientRect());
          const k = perCard[target] ?? 0;
          perCard[target] = k + 1;
          const n = STICKERS.filter((t) => TARGETS[t.label] === target).length;
          const slots = n === 1 ? [SLOT_X[2]] : SLOT_X;
          x1 = cr.left + cr.w * slots[k];
          y1 = cr.top + (k % 2 === 0 ? 2 : 8);
          ctop = cr.top;
        }
        return {
          x0: sr.left + sr.w / 2,
          y0: sr.top + sr.h / 2,
          x1,
          y1,
          r0: s.rotate,
          r1: s.rotate * 0.5 + (i % 2 === 0 ? -3 : 3),
          sStart: vh * 0.08 + i * 14,
          sEnd: Math.max(vh * 0.08 + 160, ctop - vh * 0.5),
          arc: (sr.left + sr.w / 2 < base.width / 2 ? -1 : 1) * 70,
        };
      });
    };

    const paint = () => {
      raf = 0;
      const s = -wrap.getBoundingClientRect().top;
      const flying = s > 4;
      hero.style.visibility = flying ? "hidden" : "visible";
      STICKERS.forEach((_, i) => {
        const el = elRefs.current[i];
        const g = geo[i];
        if (!el) return;
        if (!g || !flying) {
          el.style.opacity = "0";
          return;
        }
        const t = clamp01((s - g.sStart) / (g.sEnd - g.sStart));
        const e = ease(t);
        const bump = Math.sin(Math.PI * t);
        const x = lerp(g.x0, g.x1, e) + bump * g.arc;
        const y = lerp(g.y0, g.y1, e) - bump * 60;
        const r = lerp(g.r0, g.r1, e);
        const sc = 1 + 0.16 * bump;
        el.style.opacity = "1";
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${r}deg) scale(${sc})`;
      });
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const remeasure = () => {
      measure();
      schedule();
    };

    remeasure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("load", remeasure);
    const ro = new ResizeObserver(remeasure);
    ro.observe(root);
    // Fonts and images settle after first paint.
    const timers = [400, 1200, 3000].map((ms) => window.setTimeout(remeasure, ms));
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("load", remeasure);
      ro.disconnect();
      timers.forEach(clearTimeout);
      if (raf) cancelAnimationFrame(raf);
      hero.style.visibility = "visible";
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden className="pointer-events-none absolute inset-0 z-30">
      {STICKERS.map((s, i) => (
        <div
          key={s.label}
          ref={(el) => {
            elRefs.current[i] = el;
          }}
          className="absolute left-0 top-0 w-max opacity-0"
          style={{ willChange: "transform" }}
        >
          <span
            className="block whitespace-nowrap rounded-full px-3.5 py-1.5 text-[0.95rem] font-extrabold leading-none tracking-tight text-[#111] sm:px-4 sm:py-2 sm:text-base"
            style={{
              backgroundColor: s.bg,
              border: "3px solid #fff",
              boxShadow: "0 1px 0 rgba(17,17,17,0.06), 0 8px 18px rgba(17,17,17,0.14)",
            }}
          >
            {s.label}
          </span>
        </div>
      ))}
    </div>
  );
}
