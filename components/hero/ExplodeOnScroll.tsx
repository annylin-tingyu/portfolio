"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Turns scroll progress through the hero into a CSS variable `--p` (0 to 1)
// that the stage's flying elements read. The value moves in 14 discrete steps, so the burst plays
// choppy like stop motion. While it is moving, hover cards are switched off (data-away).
// It also makes the tag cards tappable on touch screens.
const STEPS = 14;

export function ExplodeOnScroll({ children, w, h }: { children: ReactNode; w: number; h: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sec = el.closest("section");
    let range = 400;
    let raf = 0;
    let last = -1;

    const measure = () => {
      range = Math.max(260, (sec ? sec.offsetHeight : window.innerHeight) * 0.5);
      paint();
    };
    const paint = () => {
      raf = 0;
      const raw = Math.min(1, Math.max(0, window.scrollY / range));
      const p = Math.round(raw * STEPS) / STEPS;
      if (p === last) return;
      last = p;
      el.style.setProperty("--p", String(p));
      if (p > 0) el.setAttribute("data-away", "1");
      else el.removeAttribute("data-away");
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Touch screens cannot hover, so a tap opens a tag's card (data-open) and a tap anywhere else, or scrolling, closes it.
  // Mouse users keep the hover behaviour; the CSS only listens to :hover on devices that can hover.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let touch = false;
    const closeAll = () => el.querySelectorAll("[data-open]").forEach((n) => n.removeAttribute("data-open"));
    const onPointerDown = (e: PointerEvent) => {
      touch = e.pointerType !== "mouse";
    };
    const onClick = (e: MouseEvent) => {
      if (!touch) return;
      const target = e.target as Element | null;
      const sticker = target?.closest?.(".sticker.has-tip") as HTMLElement | null;
      if (sticker && el.contains(sticker)) {
        if (target?.closest?.(".tip")) return; // taps inside an open card (the case study link) behave normally
        const wasOpen = sticker.hasAttribute("data-open");
        closeAll();
        if (!wasOpen) sticker.setAttribute("data-open", "1");
        return;
      }
      closeAll();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("click", onClick);
    window.addEventListener("scroll", closeAll, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("click", onClick);
      window.removeEventListener("scroll", closeAll);
    };
  }, []);

  return (
    <div ref={ref} style={{ width: w, height: h }}>
      {children}
    </div>
  );
}
