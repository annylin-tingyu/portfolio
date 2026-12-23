// Fog that sits high in the hero so the headline has a pale backdrop.
// Same drifting cloud image and animation as components/city/CityFog.tsx, but higher, bigger and more opaque,
// plus a static soft haze so the area behind the text stays light even between passing clouds.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const CLOUDS = [
  { top: "-6%", width: "62vw", maxWidth: 860, duration: "70s", delay: "-8s", opacity: 0.92, blur: 3 },
  { top: "4%", width: "54vw", maxWidth: 740, duration: "92s", delay: "-50s", opacity: 0.88, blur: 3 },
  { top: "12%", width: "46vw", maxWidth: 620, duration: "58s", delay: "-30s", opacity: 0.8, blur: 2 },
];

export function HighFog() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse 62% 26% at 50% 16%, rgba(255,255,255,0.75), rgba(255,255,255,0) 100%)" }}
      />
      {CLOUDS.map((c, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={i}
          src={`${basePath}/cloud.avif`}
          alt=""
          className="city-fog-cloud absolute left-0 h-auto"
          style={{
            top: c.top,
            width: c.width,
            maxWidth: c.maxWidth,
            opacity: c.opacity,
            filter: `blur(${c.blur}px)`,
            animationDuration: c.duration,
            animationDelay: c.delay,
          }}
        />
      ))}
    </div>
  );
}
