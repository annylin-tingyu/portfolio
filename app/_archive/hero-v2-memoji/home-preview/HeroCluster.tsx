"use client";

// ARCHIVE, hero version 2. Scroll-linked collapse of the avatar + tags group:
// as the page scrolls, every tag drifts toward her chest while shrinking, then the tags fade
// and she shrinks and fades. Scrolling back up plays it in reverse (it is a pure function of scrollY).
// Archived, see app/_archive/README.md.

import { useEffect, useRef } from "react";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);

export function HeroCluster({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const avatar = root.querySelector<HTMLElement>("[data-hero-avatar]");
    const tags = Array.from(root.querySelectorAll<HTMLElement>("li.sticker"));
    const hero = root.closest("section");
    if (!avatar) return;

    let raf = 0;
    let range = window.innerHeight * 0.5; // scroll distance for the whole collapse, set in measure()

    // Offsets are layout-based (offsetLeft/Top ignore transforms), measured from the cluster's top-left.
    const measure = () => {
      // Collapse range: how far she rides up on Work's top edge before she is gone.
      range = Math.max(240, window.innerHeight * 0.45);
      const tx = avatar.offsetLeft + avatar.offsetWidth / 2;
      const ty = avatar.offsetTop + avatar.offsetHeight * 0.62; // her chest
      // She shrinks toward her bottom edge (so she keeps standing on the section edge), which moves her
      // chest down by (bottom - chest) * shrink. The tags aim at where the chest ends up.
      const sink = (avatar.offsetTop + avatar.offsetHeight - ty) * 0.55;
      tags.forEach((li) => {
        if (!li.offsetWidth) return; // hidden at this screen size
        const cx = li.offsetLeft + li.offsetWidth / 2;
        const cy = li.offsetTop + li.offsetHeight / 2;
        li.style.setProperty("--dx", `${tx - cx}px`);
        li.style.setProperty("--dy", `${ty - cy + sink}px`);
      });
    };

    const paint = () => {
      raf = 0;
      const y = window.scrollY;
      const p = ease(clamp01(y / range));
      root.style.setProperty("--p", p.toFixed(4));
      // She rises more slowly than Work does, so the Work edge slowly covers her while the hero stays pinned.
      root.style.setProperty("--ride", `${Math.min(y, range) * 0.6}px`); // slower than Work, so she sinks behind its edge
      // The pinned headline dims a little while Work covers it.
      hero?.style.setProperty("--cover", clamp01(y / (window.innerHeight * 0.9)).toFixed(4));
      root.style.setProperty("--tags-o", String(1 - clamp01((p - 0.3) / 0.4)));
      root.style.setProperty("--av-o", String(1 - clamp01((p - 0.6) / 0.4)));
      if (p > 0.04) root.setAttribute("data-collapsing", "");
      else root.removeAttribute("data-collapsing");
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
    // fonts and the avatar image settle after first paint
    const timers = [300, 1000, 2500].map((ms) => window.setTimeout(remeasure, ms));
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("load", remeasure);
      ro.disconnect();
      timers.forEach(clearTimeout);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className={`hero-cluster ${className ?? ""}`}>
      <style>{`
        .hero-cluster { translate: 0 calc(var(--ride, 0px) * -1); }
        section:has(> div > .hero-cluster) > :not(div) {
          opacity: calc(1 - 0.6 * var(--cover, 0));
          translate: 0 calc(var(--cover, 0) * -28px);
        }
        .hero-cluster [data-hero-avatar] {
          position: relative;
          z-index: 2; /* tags tuck in BEHIND her instead of ghosting over her face */
          transform-origin: 50% 100%;
          scale: calc(1 - 0.55 * var(--p, 0));
          opacity: var(--av-o, 1);
        }
        .hero-cluster ul[aria-label] { opacity: var(--tags-o, 1); }
        .hero-cluster .sticker {
          translate: calc(var(--dx, 0px) * var(--p, 0)) calc(var(--dy, 0px) * var(--p, 0));
          scale: calc(1 - 0.78 * var(--p, 0));
        }
        .hero-cluster[data-collapsing] .sticker { pointer-events: none !important; }
      `}</style>
      {children}
    </div>
  );
}
