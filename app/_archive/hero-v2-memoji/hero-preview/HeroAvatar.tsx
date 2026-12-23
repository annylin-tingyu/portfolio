"use client";

// ARCHIVE, hero version 2. The waving avatar is an animated WebP.
//
// Pausing: while a sticker's fact card is open (hover, focus or tap) the wave must freeze
// and then RESUME from the same frame. An <img> can't do that (browsers drop a hidden image's
// animation state and restart it), so where the browser supports ImageDecoder we play the
// frames ourselves on a canvas: pausing just stops our clock. Browsers without ImageDecoder
// keep the plain <img> and get a simpler freeze (a snapshot) that restarts on resume.

import { useEffect, useRef } from "react";

type DecodedFrame = { image: CanvasImageSource & { close(): void }; duration: number | null };
type Decoder = {
  tracks: { ready: Promise<void>; selectedTrack?: { frameCount: number } };
  completed: Promise<void>;
  decode(o: { frameIndex: number }): Promise<{ image: DecodedFrame["image"] }>;
  close(): void;
};
type DecoderCtor = new (init: { data: ArrayBuffer; type: string }) => Decoder;

const DEFAULT_FRAME_MS = 40;

export function HeroAvatar({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;

    let paused = false;
    let disposed = false;
    let raf = 0;
    let decoder: Decoder | null = null;
    let usingDecoder = false;

    /* ---- is a fact card open? Same test the CSS uses: hover, or keyboard focus (not a mouse click) ---- */
    const OPEN = ".sticker.has-tip:hover, .sticker.has-tip:focus-visible, .sticker.has-tip:has(:focus-visible)";
    const recompute = () => {
      if (document.querySelector(OPEN)) pause();
      else resume();
    };
    // wait a frame so :hover / :focus-visible have updated before we look
    const schedule = () => requestAnimationFrame(recompute);

    /* ---- fallback (no ImageDecoder): snapshot the <img>, restart on resume ---- */
    const snapshotPause = () => {
      if (!img.complete || !img.naturalWidth) return;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext("2d")?.drawImage(img, 0, 0);
      canvas.style.opacity = "1";
      img.style.opacity = "0";
    };
    const snapshotResume = () => {
      canvas.style.opacity = "0";
      img.style.opacity = "1";
    };

    function pause() {
      if (paused) return;
      paused = true;
      if (!usingDecoder) snapshotPause();
    }
    function resume() {
      if (!paused) return;
      paused = false;
      if (!usingDecoder) snapshotResume();
    }

    /* ---- real pause/resume: play the frames ourselves ---- */
    const Ctor = (window as unknown as { ImageDecoder?: DecoderCtor }).ImageDecoder;
    if (Ctor) {
      (async () => {
        try {
          const buf = await (await fetch(src)).arrayBuffer();
          if (disposed) return;
          const dec = new Ctor({ data: buf, type: "image/webp" });
          await dec.tracks.ready;
          await dec.completed;
          const count = dec.tracks.selectedTrack?.frameCount ?? 0;
          if (disposed || count < 2) {
            dec.close();
            return;
          }
          decoder = dec;

          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          let index = -1; // frame currently on screen
          let curMs = 0; // how long that frame should stay
          let elapsed = 0;
          let busy = false;
          let last = performance.now();

          const show = async (i: number) => {
            busy = true;
            try {
              const { image } = (await dec.decode({ frameIndex: i })) as {
                image: DecodedFrame["image"] & { displayWidth: number; displayHeight: number; duration: number | null };
              };
              if (disposed) {
                image.close();
                return;
              }
              if (canvas.width !== image.displayWidth) {
                canvas.width = image.displayWidth;
                canvas.height = image.displayHeight;
              }
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              ctx.drawImage(image, 0, 0);
              const ms = image.duration ? image.duration / 1000 : DEFAULT_FRAME_MS;
              image.close();
              index = i;
              curMs = ms;
              canvas.dataset.frame = String(i);
              if (!usingDecoder) {
                // first frame is up: switch from the <img> to the canvas for good
                usingDecoder = true;
                canvas.style.opacity = "1";
                img.style.visibility = "hidden"; // keep its box so the canvas has a size to fill
              }
            } finally {
              busy = false;
            }
          };

          const tick = (now: number) => {
            if (disposed) return;
            const dt = now - last;
            last = now;
            if (!paused && !busy) {
              elapsed += dt;
              if (index < 0 || elapsed >= curMs) {
                // carry the leftover time forward so 40ms frames don't round up to 50ms
                if (index >= 0) elapsed = Math.min(elapsed - curMs, curMs);
                void show((index + 1) % count);
              }
            }
            raf = requestAnimationFrame(tick);
          };
          // if the <img> was already frozen by the fallback when we got here, undo that
          snapshotResume();
          await show(0);
          last = performance.now();
          raf = requestAnimationFrame(tick);
        } catch {
          // decoding failed: stay on the plain <img>
        }
      })();
    }

    document.addEventListener("pointerover", schedule);
    document.addEventListener("pointerout", schedule);
    document.addEventListener("focusin", schedule);
    document.addEventListener("focusout", schedule);
    document.documentElement.addEventListener("pointerleave", schedule);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      decoder?.close();
      document.removeEventListener("pointerover", schedule);
      document.removeEventListener("pointerout", schedule);
      document.removeEventListener("focusin", schedule);
      document.removeEventListener("focusout", schedule);
      document.documentElement.removeEventListener("pointerleave", schedule);
    };
  }, [src]);

  return (
    <div data-hero-avatar className={`relative mx-auto ${className ?? ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        className="block h-auto w-full transition-opacity duration-200"
      />
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-200"
      />
    </div>
  );
}
