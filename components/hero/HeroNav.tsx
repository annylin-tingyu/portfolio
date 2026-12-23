"use client";

import { useEffect } from "react";

// While the hero is behind the site header, the header turns into a light glass strip
// so the sky shows through; once the Work section reaches the header it goes back to the normal white bar.
// It only sets inline styles on the existing header and removes them again on unmount, so no other page is affected.
const HEADER_H = 57;

export function HeroNav() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>("header.sticky");
    const hero = document.querySelector<HTMLElement>("section");
    if (!header || !hero) return;

    header.style.transition = "background-color 250ms ease, border-color 250ms ease, backdrop-filter 250ms ease";
    let raf = 0;
    let on: boolean | null = null;

    const apply = () => {
      raf = 0;
      const heroBottom = hero.getBoundingClientRect().bottom + window.scrollY;
      const overHero = window.scrollY < heroBottom - HEADER_H;
      if (overHero === on) return;
      on = overHero;
      if (overHero) {
        header.style.backgroundColor = "rgba(255,255,255,0.28)";
        header.style.borderBottomColor = "transparent";
        header.style.backdropFilter = "blur(10px)";
        header.style.setProperty("-webkit-backdrop-filter", "blur(10px)");
      } else {
        header.style.removeProperty("background-color");
        header.style.removeProperty("border-bottom-color");
        header.style.removeProperty("backdrop-filter");
        header.style.removeProperty("-webkit-backdrop-filter");
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      for (const prop of ["background-color", "border-bottom-color", "backdrop-filter", "-webkit-backdrop-filter", "transition"]) {
        header.style.removeProperty(prop);
      }
    };
  }, []);

  return null;
}
