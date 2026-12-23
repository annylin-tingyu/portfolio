# Hero archive

Every version of the home page hero, kept so the evolution can be shown later.
This folder starts with an underscore, so Next.js does not route it and none of it is deployed.
The code still type-checks, but the pages are not reachable in a browser as they are.

| Version | Look | Where |
|---|---|---|
| v1 | City hero: pale sky gradient, die-cut Golden Gate Bridge sticker, drifting fog, typewriter headline, floating pill nav. Live until December 2026. | `hero-v1-city/CityHeroV1.tsx` |
| v2 | Waving Memoji with floating tag stickers on white (plus a paused glass-screens swipe experiment, made with Gemini and Google Flow). | `hero-v2-memoji/` |
| v3 | Paper collage on dotted paper: cut-out photo of Anny with tag labels around her. | `hero-v3-collage/page.tsx` |
| v4 | Current home page: the same cut-out on a blue sky with the Golden Gate Bridge, fog and a grass hill. | `app/(home)/page.tsx` and `components/hero/` (uses the floating pill nav, like About) |

Screenshots of each version (desktop and phone, taken 23 Dec 2026) are in `screenshots/`.
v1's screenshot was taken from the live page before the swap. There are no screenshots of the paused screens experiment.

## Bringing a version back to look at it

1. Copy its `page.tsx` (or, for v2, the `hero-preview` or `home-preview` folder) into a new route, for example `app/hero-v2/`.
2. v2 only: copy the files in `hero-v2-memoji/assets/` into `public/hero-preview/`. The pages load them from there.
3. v3 and v4 share the stage in `components/hero/` and the images in `public/hero/`, so they need no assets.
4. Do not deploy the route. Delete it again when you are done.

## Notes

- `components/hero/CollageStage.tsx` still has the switches (`showWindow`, `props`, `scene`, `sticker`) that produced the v3 look, so v3 keeps rendering.
- v1 and v3 import shared pieces from `components/city/`. If you change those, check these archives still look right.
- `hero-v2-memoji/assets/` keeps only the two files the code uses: `memoji-mp4.webp` (the waving Memoji) and `screens-swipe.mp4` (the paused swiping experiment, about 4 MB together). Earlier attempts were deleted.
