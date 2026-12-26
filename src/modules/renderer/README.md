# Renderer contract (`@modules/renderer`)

Contract between Space and its scene renderers. The app describes _what_ to show; a
renderer decides _how_. The 2D implementation (`FlatRenderHost`) lives here; the render mode
(`3d` / `lite` / `2d`) also sets the quality preset and motion of Space scenes (painted backdrops
from `@modules/space-assets`, the 2D flight canvas).

## Layers

| Folder        | What                                                                                           | Depends on        |
| ------------- | ---------------------------------------------------------------------------------------------- | ----------------- |
| `model/`      | scene descriptor, camera request, quality preset, render host props and events                 | —                 |
| `core/`       | capability detection, render mode choice, camera transition, error normalizing, 2D layout math | `model/`          |
| `components/` | `FlatRenderHost` — the 2D implementation                                                       | `core/`, `model/` |
| `testing/`    | synthetic scenes for tests and stories                                                         | `model/`          |

No Vue or DOM types leak into the contract (`model/`, `core/`).

## Render host

| Input     | Type              | Notes                                                                 |
| --------- | ----------------- | --------------------------------------------------------------------- |
| `scene`   | `SceneDescriptor` | kind (`galaxy` / `sector` / `station`), focus, body look, nodes by ID |
| `camera`  | `CameraRequest`   | target node and `flight` / `cut` transition                           |
| `label`   | `string`          | accessible name of the scene, localized by the app                    |
| `quality` | `QualityPreset`   | `high` / `medium` / `low`                                             |

Events: `select(id)`, `flight-done(request)`, `error(error)`, `ready(mode)`. HTML overlay
(HUD, labels, panels) is passed through slots. Node labels come localized from the app.

## Mode choice

1. `detectCapabilities()` — WebGL and its renderer name (the probe context is released at once),
   reduced motion,
   save-data, device memory and CPU cores;
   every probe is wrapped in `try/catch`, without a browser the answer is “no WebGL”.
2. `resolveRenderMode({ preference, capabilities, failedModes })` — `auto` picks 3D, lite on a
   low-end device or save-data, 2D without WebGL or with a software renderer (SwiftShader,
   llvmpipe: 3D on the CPU blocks the main thread for hundreds of milliseconds). A manual preference wins over auto, even without
   WebGL: scenes draw on a 2D canvas and images, so missing WebGL only steers the auto choice. After an error the failed mode is skipped along
   3D → lite → 2D; 2D is always available.
3. `getQualityPreset(mode, capabilities)` and `getCameraTransition(request, mode, reducedMotion)`
   — reduced motion and 2D always get a `cut` instead of a flight.

## 2D implementation (`FlatRenderHost`)

The reference implementation and the final fallback. An SVG backdrop (seeded starfield, routes
between galaxy systems, a central body in sector and station views) sits under HTML buttons
placed by percent, so every node is a real button: Tab enters the scene at the camera target,
arrows move along the nodes with wrap-around, Home/End jump to the edges, Enter/Space select.

- Camera: no flight in 2D — the target gets a ring and `aria-current="location"`, `flight-done`
  fires right after the render with a `cut` transition.
- Scene change: a short fade, disabled when `reducedMotion` is set.
- Quality: only the starfield density changes (`FLAT_STAR_COUNT`).
- `ready('2d')` on mount; 2D has no render errors, so `error` is never emitted.
