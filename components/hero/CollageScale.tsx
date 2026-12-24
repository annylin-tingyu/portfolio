"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Scales a fixed-size design stage (w x h) down so it fits the
// viewport width and the height left under the headline, so the whole scene stays on screen.
export function CollageScale({ children, w = 640, h = 480, reserve = 67 }: { children: ReactNode; w?: number; h?: number; reserve?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const calc = () => {
      const el = ref.current;
      if (!el) return;
      const sec = el.closest("section");
      // Measure from the container's own top (it does not move when the stage shrinks), not the stage's top.
      const parent = el.parentElement as HTMLElement;
      const padTop = parseFloat(getComputedStyle(parent).paddingTop) || 0;
      const top = parent.getBoundingClientRect().top - (sec ? sec.getBoundingClientRect().top : 0) + padTop;
      const availH = window.innerHeight - reserve - top - 52;
      const availW = window.innerWidth - 48;
      setS(Math.max(0.5, Math.min(1, availW / w, availH / h)));
      setReady(true);
    };
    calc();
    window.addEventListener("resize", calc);
    const t = window.setTimeout(calc, 400); // after fonts settle and the headline reserves its height
    return () => {
      window.removeEventListener("resize", calc);
      window.clearTimeout(t);
    };
  }, [w, h, reserve]);

  return (
    <div ref={ref} style={{ width: w * s, height: h * s, opacity: ready ? 1 : 0 }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0", ["--s" as string]: s }}>{children}</div>
    </div>
  );
}
