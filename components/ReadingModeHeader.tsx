"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

type Chapter = { label: string; targetId: string };
type SectionToChapter = Record<string, number>;

const CRM_CHAPTERS: Chapter[] = [
  { label: "Overview", targetId: "context" },
  { label: "The Shift", targetId: "the-inflection-point-marketplace" },
  { label: "Strategy", targetId: "my-role" },
  { label: "Outcome", targetId: "outcome" },
];

const CRM_SECTION_TO_CHAPTER: SectionToChapter = {
  context: 0,
  "the-inflection-point-marketplace": 1,
  "my-role": 2,
  outcome: 3,
  "what-i-learned": 3,
};

const AUTO_TABLE_CHAPTERS: Chapter[] = [
  { label: "Overview", targetId: "context" },
  { label: "The Core Tension", targetId: "the-inflection-point" },
  { label: "Strategy", targetId: "my-role" },
  { label: "Behavior", targetId: "outcome" },
];

const AUTO_TABLE_SECTION_TO_CHAPTER: SectionToChapter = {
  context: 0,
  "the-inflection-point": 1,
  "my-role": 2,
  outcome: 3,
  "what-i-learned": 3,
};

const AI_EVENT_CHAPTERS: Chapter[] = [
  { label: "Overview", targetId: "problem" },
  { label: "Key Insight", targetId: "key-insight" },
  { label: "Solution", targetId: "solution" },
  { label: "Design Decisions", targetId: "design-decisions" },
  { label: "Outcome", targetId: "outcome" },
];

const AI_EVENT_SECTION_TO_CHAPTER: SectionToChapter = {
  problem: 0,
  "friction-points": 0,
  "key-insight": 1,
  solution: 2,
  metrics: 2,
  "design-decisions": 3,
  outcome: 4,
  "what-i-learned": 4,
};

/** Offset from viewport top so the section heading has breathing room below the header */
const SCROLL_TOP_OFFSET = 140;

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - SCROLL_TOP_OFFSET;
  window.scrollTo({ top, behavior: "smooth" });
}

// Frosted-glass chrome matching the /city + /about nav.
const MONO = {
  borderColor: "rgba(117,115,114,0.15)",
  bg: "rgba(255,255,255,0.55)",
  text: "#111111",
  textMuted: "#6B6B6B",
} as const;

const GLASS_BLUR = "blur(14px)";

export function ReadingModeHeader() {
  const pathname = usePathname();
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  /** When user clicks a chapter, we pin the indicator here until scroll reaches that section (avoids jump through intermediate sections). */
  const scrollTargetIndexRef = useRef<number | null>(null);

  /** Mobile only: reveal the indicator while scrolling, hide it once reading (idle),
   *  so it doesn't sit on top of the smaller reading area. */
  const [hidden, setHidden] = useState(false);
  const menuOpenRef = useRef(menuOpen);
  menuOpenRef.current = menuOpen;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    let timer: ReturnType<typeof setTimeout>;
    const scheduleHide = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (mq.matches && !menuOpenRef.current) setHidden(true);
      }, 1100);
    };
    const onScroll = () => {
      setHidden(false);
      scheduleHide();
    };
    const onMqChange = () => {
      if (!mq.matches) setHidden(false);
    };
    scheduleHide();
    window.addEventListener("scroll", onScroll, { passive: true });
    mq.addEventListener?.("change", onMqChange);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      mq.removeEventListener?.("change", onMqChange);
    };
  }, []);

  // Never stay hidden while the chapter menu is open.
  useEffect(() => {
    if (menuOpen) setHidden(false);
  }, [menuOpen]);

  const { chapters, sectionToChapter } = useMemo(() => {
    if (pathname === "/projects/auto-table-assignment") {
      return {
        chapters: AUTO_TABLE_CHAPTERS,
        sectionToChapter: AUTO_TABLE_SECTION_TO_CHAPTER,
      };
    }
    if (pathname === "/projects/ai-event-planning") {
      return {
        chapters: AI_EVENT_CHAPTERS,
        sectionToChapter: AI_EVENT_SECTION_TO_CHAPTER,
      };
    }
    return {
      chapters: CRM_CHAPTERS,
      sectionToChapter: CRM_SECTION_TO_CHAPTER,
    };
  }, [pathname]);

  const handleChapterSelect = (idx: number) => {
    scrollTargetIndexRef.current = idx;
    setActiveIndex(idx);
    scrollToSection(chapters[idx].targetId);
    setMenuOpen(false);
  };

  useEffect(() => {
    const sectionIds = Object.keys(sectionToChapter);
    const targets = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el != null);
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const pending = scrollTargetIndexRef.current;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          const chapterIdx = sectionToChapter[id];
          if (chapterIdx === undefined) continue;
          if (pending !== null) {
            if (chapterIdx === pending) {
              setActiveIndex(chapterIdx);
              scrollTargetIndexRef.current = null;
            }
          } else {
            setActiveIndex(chapterIdx);
          }
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0 }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname, sectionToChapter]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (menuRef.current && !menuRef.current.contains(target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [menuOpen]);

  return (
    <header
      className="sticky top-6 z-[100] mx-6 mt-6 flex min-h-[44px] cursor-none items-center justify-between overflow-visible px-4 py-3 md:px-6"
      style={{
        transition: "transform 260ms ease, opacity 260ms ease",
        transform: hidden ? "translateY(-180%)" : "translateY(0)",
        opacity: hidden ? 0 : 1,
        pointerEvents: hidden ? "none" : undefined,
      }}
    >
      {/* Back — always goes to home (consistent when opening case study via direct URL) */}
      <Link
        href="/"
        className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-none items-center justify-center gap-1 px-3 py-2 text-[13px] text-[#6B6B6B] transition-colors hover:text-[#569AEB] md:min-h-0 md:min-w-0 md:justify-start"
        style={{
          fontFamily: "var(--font-plex-mono), monospace",
          border: `1px solid ${MONO.borderColor}`,
          backgroundColor: MONO.bg,
          backdropFilter: GLASS_BLUR,
          WebkitBackdropFilter: GLASS_BLUR,
          borderRadius: 10,
        }}
        aria-label="Back to home"
      >
        <span aria-hidden>←</span>
        <span className="hidden md:inline">Back</span>
      </Link>

      {/* Center: mobile = label + menu; desktop = tab bar */}
      <nav
        className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center"
        aria-label="Current section"
      >
        {/* Mobile: compact label + popover */}
        <div ref={menuRef} className="relative md:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex min-h-[44px] min-w-[44px] cursor-none items-center gap-1 rounded-lg border px-3 py-2 text-left text-[13px]"
            style={{
              border: `1px solid ${MONO.borderColor}`,
              backgroundColor: MONO.bg,
              backdropFilter: GLASS_BLUR,
              WebkitBackdropFilter: GLASS_BLUR,
              color: MONO.text,
              borderRadius: 10,
              fontFamily: "var(--font-plex-mono), monospace",
            }}
            aria-expanded={menuOpen}
            aria-haspopup="listbox"
            aria-label={`Reading: ${chapters[activeIndex].label}. Open chapter menu`}
          >
            <span className="whitespace-nowrap">
              Reading: {chapters[activeIndex].label} ▾
            </span>
          </button>
          {menuOpen && (
            <ul
              role="listbox"
              className="absolute left-1/2 top-full z-50 mt-1 w-[min(280px,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-lg border"
              style={{
                border: `1px solid ${MONO.borderColor}`,
                backgroundColor: MONO.bg,
                backdropFilter: GLASS_BLUR,
                WebkitBackdropFilter: GLASS_BLUR,
                borderRadius: 10,
              }}
            >
              {chapters.map((ch, idx) => (
                <li key={ch.targetId} role="option" aria-selected={activeIndex === idx}>
                  <button
                    type="button"
                    onClick={() => handleChapterSelect(idx)}
                    className="w-full min-h-[44px] cursor-none border-b border-[#EDEDED] px-4 py-3 text-left text-[13px] last:border-b-0"
                    style={{
                      color: idx === activeIndex ? MONO.text : MONO.textMuted,
                      fontFamily: "var(--font-plex-mono), monospace",
                    }}
                  >
                    {ch.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Desktop: centered tab bar */}
        <div
          className="hidden md:flex md:items-center md:gap-2 md:rounded-lg md:border md:px-3 md:py-2"
          style={{
            borderColor: MONO.borderColor,
            borderRadius: 10,
            backgroundColor: MONO.bg,
            backdropFilter: GLASS_BLUR,
            WebkitBackdropFilter: GLASS_BLUR,
            fontFamily: "var(--font-plex-mono), monospace",
          }}
        >
          {chapters.map((ch, idx) => {
            const isActive = activeIndex === idx;
            return (
              <button
                key={ch.targetId}
                type="button"
                onClick={() => handleChapterSelect(idx)}
                className={`shrink-0 cursor-none whitespace-nowrap rounded px-2 py-1 text-[13px] transition-colors duration-[120ms] hover:text-[#569AEB] ${
                  isActive ? "text-[#111111]" : "text-[#6B6B6B]"
                }`}
              >
                <span className="relative inline-block">
                  {ch.label}
                  <span
                    className="pointer-events-none absolute left-0 right-0 bottom-0 h-0.5 origin-left"
                    style={{
                      backgroundColor: "#64b5f6",
                      transform: isActive ? "scaleX(1)" : "scaleX(0)",
                      transition: "transform var(--motion-duration-medium) var(--motion-ease-out)",
                    }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Spacer for center alignment */}
      <div className="w-14 shrink-0 md:w-20" aria-hidden />
    </header>
  );
}
