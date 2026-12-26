# Live Backdrop (`@modules/live-backdrop`)

Brings the painted Space backdrops to life without a 3D library: a WebGL 1 fragment shader draws
the still picture plus live details (twinkling stars, flowing nebula, lights, shuttles, dust). The
scene never moves — no parallax: only glows and lights are animated. Space only; Professional never
imports it.

## Layers

| Folder    | What                                                                      | Depends on               |
| --------- | ------------------------------------------------------------------------- | ------------------------ |
| `model/`  | live mode (`full` / `lite` / `off`), plane depths, pixel ratio, limits    | —                        |
| `shader/` | GLSL: common helpers, frame assembly, scene details, markup details data  | `model/`, `space-assets` |
| `engine/` | WebGL renderer and `loadLiveEngine()` — the shader chunk is loaded lazily | `model/`, `shader/`      |

The public entry exports `model/` and the engine types and loader only: shaders and the WebGL code
stay out of the main bundle and load when a screen needs a live canvas.

## Plane mask

A scene has 2–3 planes: near (stations, map planets, a lab table with its manipulators), mid (the
FORGE planet, far robots and desks of a lab) and far (smooth depth). A lossless RGBA mask at half
width (R — far depth, G — near mask, B — mid mask; `SpaceAsset.liveMask` in `@modules/space-assets`,
full tier only) tells the scene details where they are: stars twinkle only far away, lava flows on
the planet, station lights glow on the stations, the nebula flows behind the objects.

## Details

Markup details (shuttles, beacons, glows, running rings, sparks; in labs lasers, screens, light
beams and flickering lamps) are data: `SpaceBackdrop.effects` in `@modules/space-assets` — kind,
points in frame fractions, sizes in source pixels, tint, period and phase. The renderer packs them
once into the `uFx` uniform array (3 `vec4` per detail, up to `LIVE_EFFECT_LIMIT`). Details without
markup — twinkling stars, dust, nebula flow, colour-driven glow — stay in the scene GLSL keyed by
backdrop id (`LIVE_SCENES`); a backdrop without one stays static. A scene without a mask
(`SpaceBackdrop.live`, the `vista-planet` behind HUD screens) has details only.

## Modes

`full` (render mode 3D) — details by the plane mask and dust, pixel ratio ≤ 1.5. `lite` — details
without the mask and dust, the mask is not loaded, pixel ratio 1. `off` (2D, reduced motion) — the
static picture. No WebGL, a shader error or a lost context — the static picture, silently. The loop
pauses while the tab is hidden. A backdrop without a mask and a blurred one (under HUD screens) go
no higher than `lite`; the canvas blurs with the picture.
