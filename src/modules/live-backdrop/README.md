# Live Backdrop (`@modules/live-backdrop`)

Brings the painted Space backdrops to life without a 3D library: a WebGL 1 fragment shader draws
the picture split into planes (2.5D parallax) plus live details (twinkling stars, flowing nebula,
lights, shuttles, dust). Space only; Professional never imports it.

## Layers

| Folder    | What                                                                          | Depends on               |
| --------- | ----------------------------------------------------------------------------- | ------------------------ |
| `model/`  | live mode (`full` / `lite` / `off`), plane depths, strength, input constants  | —                        |
| `core/`   | pure math: mode from the render mode, shift inputs and smoothing, plane masks | `model/`, `renderer`     |
| `shader/` | GLSL: common helpers, frame assembly, scene details, markup details as data   | `model/`, `space-assets` |
| `engine/` | WebGL renderer and `loadLiveEngine()` — the shader chunk is loaded lazily     | `model/`, `shader/`      |

The public entry exports `model/`, `core/` and the engine types and loader only: shaders and the
WebGL code stay out of the main bundle and load when a screen needs a live canvas.

## Planes

A scene has 2–3 planes. The near plane (stations, map planets, a lab table with its manipulators)
and the mid plane (the FORGE planet, far robots and desks of a lab) are cut out by masks and move rigidly; the far plane moves by its own smooth depth.
Under the cut-out objects the plates are the picture with those objects inpainted, so a shift
reveals the scene behind them instead of a stretch. Assets per scene (full tier only, listed in
`@modules/space-assets`): a lossless RGBA mask (R — far depth, G — near mask, B — mid mask) and
the plates, at half width.

A plane with depth `d` moves by `offset × (d − 0.3)`; HUD anchors read their plane from the mask
on the CPU once and move with it. Inputs: the pointer (smoothed), the device tilt where no
permission prompt is needed, and a slow camera drift.

## Details

Markup details (shuttles, beacons, glows, running rings, sparks; in labs lasers, screens, light
beams and flickering lamps) are data: `SpaceBackdrop.effects`
in `@modules/space-assets` — kind, points in frame fractions, sizes in source pixels, plane depth,
tint, period and phase. The renderer packs them once into the `uFx` uniform array (3 `vec4` per
detail, up to `LIVE_EFFECT_LIMIT`), and each detail moves with its own plane. Details without
markup — twinkling stars, dust, nebula flow, colour-driven glow — stay in the scene GLSL keyed by
backdrop id (`LIVE_SCENES`); a backdrop without one stays static. A scene without layers
(`SpaceBackdrop.live`, the `vista-planet` behind HUD screens) has details only.

## Modes

`full` (render mode 3D) — planes and details, frame zoomed by `FRAME_MARGIN`, pixel ratio ≤ 1.5.
`lite` — details only, no parallax and dust, layers are not loaded, pixel ratio 1. `off` (2D,
reduced motion) — the static picture. No WebGL, a shader error or a lost context — the static
picture, silently. The loop pauses while the tab is hidden. A backdrop without layers and a
blurred one (under HUD screens) go no higher than `lite`; the canvas blurs with the picture.
