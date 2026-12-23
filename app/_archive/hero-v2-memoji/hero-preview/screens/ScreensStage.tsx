"use client";

// ARCHIVE, hero version 2. Three screens that physically swipe around an arc, with
// Anny in front of them. The clip only supplies her (plain off-white background);
// she is cut out live on a canvas and layered over real moving panels.
// Archived, see app/_archive/README.md.

import { useEffect, useRef, useState } from "react";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// Clip is 1280x720 with a thin dark strip on the right and bottom edges.
const VIDEO_W = 1280;
const VIDEO_H = 720;
const STAGE_W = 1270;
const STAGE_H = 710;

// Region of the clip that holds her (head, torso and the swiping hand).
const BX = 360;
const BY = 200;
const BW = 640;
const BH = 510;
const BG: [number, number, number] = [244, 245, 240];

type Project = { title: string; tags: string; img: string };
const PROJECTS: Project[] = [
  { title: "Automatic Table Assignment", tags: "B2B · Workflow · Operations", img: "/autotablehero.webp" },
  { title: "CRM Marketplace", tags: "CRM · Commerce · B2B", img: "/crm_hero.webp" },
  { title: "AI Event Creation", tags: "AI · Social · Chat UX", img: "/owting/lets-get-planning.webp" },
];
const N = PROJECTS.length;

// Arc the screens travel along (a gentle drum seen from outside).
const RING_R = 800; // px
const STEP_DEG = 30; // angle between neighbouring screens
const PANEL_W = 400;
const PANEL_H = 360;
const CENTER_X = 640;
const CENTER_Y = 320;

// Timing. The clip is 4s: she rests, her hand sweeps left from about 1.0s to 2.0s,
// then it comes back and settles.
const DWELL_MS = 1600;
const PLAY_END = 3.7;
const SWEEP0 = 1.0;
const SWEEP1 = 2.0;

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}
function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function ScreensStage() {
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const topRef = useRef<HTMLCanvasElement>(null); // only her, drawn over the screens
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [scale, setScale] = useState(0.6);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / STAGE_W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    const top = topRef.current;
    if (!v || !top) return;
    const tctx = top.getContext("2d");
    const buf = document.createElement("canvas");
    buf.width = BW;
    buf.height = BH;
    const bctx = buf.getContext("2d", { willReadFrequently: true });
    if (!tctx || !bctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const reach = new Uint8Array(BW * BH); // 1 = background reached from the border
    const stack = new Int32Array(BW * BH);

    const bgDist = (d: Uint8ClampedArray, i: number) => {
      const dr = d[i] - BG[0];
      const dg = d[i + 1] - BG[1];
      const db = d[i + 2] - BG[2];
      return Math.sqrt(dr * dr + dg * dg + db * db);
    };

    // Cut her out: flood the background from the edges, so enclosed whites (teeth,
    // eyes) stay solid, then soften the edge and remove the off-white fringe.
    const drawFrame = () => {
      if (v.readyState < 2) return;
      bctx.drawImage(v, BX, BY, BW, BH, 0, 0, BW, BH);
      const img = bctx.getImageData(0, 0, BW, BH);
      const d = img.data;
      reach.fill(0);
      let sp = 0;
      const seed = (x: number, y: number) => {
        const k = y * BW + x;
        if (reach[k] || bgDist(d, k * 4) > 14) return;
        reach[k] = 1;
        stack[sp++] = k;
      };
      for (let x = 0; x < BW; x++) {
        seed(x, 0);
        seed(x, BH - 1);
      }
      for (let y = 0; y < BH; y++) {
        seed(0, y);
        seed(BW - 1, y);
      }
      while (sp > 0) {
        const k = stack[--sp];
        const x = k % BW;
        const y = (k - x) / BW;
        if (x > 0) seed(x - 1, y);
        if (x < BW - 1) seed(x + 1, y);
        if (y > 0) seed(x, y - 1);
        if (y < BH - 1) seed(x, y + 1);
      }
      for (let k = 0; k < BW * BH; k++) {
        const i = k * 4;
        if (!reach[k]) {
          d[i + 3] = 255;
          continue;
        }
        const a = clamp01((bgDist(d, i) - 6) / 26);
        if (a <= 0.02) {
          d[i + 3] = 0;
          continue;
        }
        // Remove the background colour that bleeds into soft edges.
        d[i] = Math.min(255, Math.max(0, (d[i] - (1 - a) * BG[0]) / a));
        d[i + 1] = Math.min(255, Math.max(0, (d[i + 1] - (1 - a) * BG[1]) / a));
        d[i + 2] = Math.min(255, Math.max(0, (d[i + 2] - (1 - a) * BG[2]) / a));
        d[i + 3] = a * 255;
      }
      tctx.clearRect(0, 0, VIDEO_W, VIDEO_H);
      tctx.putImageData(img, BX, BY);
    };

    // Screens on the arc. p is the slot: 0 center, -1 left, 1 right.
    const place = (pos: number) => {
      for (let i = 0; i < N; i++) {
        const el = panelRefs.current[i];
        if (!el) continue;
        // Wrap so a screen leaving on the left fades out and re-enters on the right.
        const p = ((((i - pos + 1.5) % N) + N) % N) - 1.5;
        const theta = (p * STEP_DEG * Math.PI) / 180;
        const x = RING_R * Math.sin(theta);
        const z = RING_R * (Math.cos(theta) - 1);
        const fade = clamp01((1.5 - Math.abs(p)) / 0.5);
        el.style.opacity = String(fade);
        el.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${p * STEP_DEG}deg)`;
      }
    };

    let raf = 0;
    let step = 0;
    let phase: "dwell" | "play" = "dwell";
    let phaseStart = performance.now();
    let paused = false;

    const startPlay = () => {
      phase = "play";
      v.currentTime = 0;
      void v.play().catch(() => undefined);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (phase === "dwell") {
        place(step);
        if (!reduced && !paused && v.readyState >= 2 && now - phaseStart >= DWELL_MS) startPlay();
      } else {
        const vt = v.currentTime;
        const progress = easeInOut(clamp01((vt - SWEEP0) / (SWEEP1 - SWEEP0)));
        place(step + progress);
        if (vt >= PLAY_END || v.ended) {
          v.pause();
          v.currentTime = 0;
          step += 1;
          phase = "dwell";
          phaseStart = now;
          place(step);
        }
      }
      drawFrame();
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (document.hidden && phase === "play") {
        v.pause();
        v.currentTime = 0;
        phase = "dwell";
        phaseStart = performance.now();
        place(step);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    place(0);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      v.pause();
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6">
      <div
        ref={boxRef}
        className="relative w-full max-w-[1100px] overflow-hidden"
        style={{ aspectRatio: `${STAGE_W} / ${STAGE_H}` }}
      >
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}
        >
          {/* The clip is only the decoder; the canvas below is what you see. */}
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <video
            ref={videoRef}
            src={`${basePath}/hero-preview/screens-swipe.mp4`}
            muted
            playsInline
            preload="auto"
            className="absolute left-0 top-0 opacity-0"
            style={{ width: VIDEO_W, height: VIDEO_H }}
          />
          {/* The screens, on a 3D arc */}
          <div
            className="absolute left-0 top-0"
            style={{
              width: STAGE_W,
              height: STAGE_H,
              perspective: 1500,
              perspectiveOrigin: `${CENTER_X}px ${CENTER_Y}px`,
            }}
          >
            {PROJECTS.map((p, i) => (
              <div
                key={p.title}
                ref={(el) => {
                  panelRefs.current[i] = el;
                }}
                className="absolute overflow-hidden bg-white"
                style={{
                  left: CENTER_X - PANEL_W / 2,
                  top: CENTER_Y - PANEL_H / 2,
                  width: PANEL_W,
                  height: PANEL_H,
                  borderRadius: 6,
                  boxShadow: "0 14px 40px rgba(70,60,110,0.22), 0 2px 6px rgba(70,60,110,0.12)",
                  backfaceVisibility: "hidden",
                }}
              >
                <div className="px-6 pt-4">
                  <div className="text-[27px] font-extrabold leading-tight text-[#111]">{p.title}</div>
                  <div className="mt-1 text-[17px] font-semibold text-[#444]">{p.tags}</div>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${basePath}${p.img}`}
                  alt=""
                  className="mt-3 block w-full object-cover"
                  style={{ height: PANEL_H - 92 }}
                />
              </div>
            ))}
          </div>
          {/* Her, above the screens */}
          <canvas
            ref={topRef}
            width={VIDEO_W}
            height={VIDEO_H}
            className="absolute left-0 top-0"
            style={{ width: VIDEO_W, height: VIDEO_H }}
          />
        </div>
      </div>
    </div>
  );
}
