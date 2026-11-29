# Renderer contract (`@modules/renderer`)

Contract between Universe and its scene renderers. The app describes _what_ to show; a
renderer decides _how_. 3D (`@modules/renderer-three`), lite and 2D implementations take the
same input and emit the same events, so switching between them changes nothing else.

## Layers

| Folder   | What                                                                           | Depends on |
| -------- | ------------------------------------------------------------------------------ | ---------- |
| `model/` | scene descriptor, camera request, quality preset, render host props and events | —          |
| `core/`  | capability detection, render mode choice, camera transition, error normalizing | `model/`   |

No Vue, Three.js or DOM types leak into the contract; the 2D implementation lands in this
module (step 5.4), the 3D one in a separate module so Professional never loads Three.js.

## Render host

| Input     | Type              | Notes                                                      |
| --------- | ----------------- | ---------------------------------------------------------- |
| `scene`   | `SceneDescriptor` | kind (`galaxy` / `sector` / `station`), focus, nodes by ID |
| `camera`  | `CameraRequest`   | target node and `flight` / `cut` transition                |
| `quality` | `QualityPreset`   | `high` / `medium` / `low`                                  |

Events: `select(id)`, `flight-done(request)`, `error(error)`, `ready(mode)`. HTML overlay
(HUD, labels, panels) is passed through slots. Node labels come localized from the app.

## Mode choice

1. `detectCapabilities()` — WebGL, reduced motion, save-data, device memory and CPU cores;
   every probe is wrapped in `try/catch`, without a browser the answer is “no WebGL”.
2. `resolveRenderMode({ preference, capabilities, failedModes })` — `auto` picks 3D, lite on a
   low-end device or save-data, 2D without WebGL. A manual preference wins over auto, but a WebGL
   mode is never enabled without WebGL. After an error the failed mode is skipped along
   3D → lite → 2D; 2D is always available.
3. `getQualityPreset(mode, capabilities)` and `getCameraTransition(request, mode, reducedMotion)`
   — reduced motion and 2D always get a `cut` instead of a flight.
