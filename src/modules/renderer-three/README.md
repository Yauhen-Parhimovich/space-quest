# Renderer Three (`@modules/renderer-three`)

The 3D implementation of the renderer contract (`@modules/renderer`) on plain Three.js. It
takes the same `RenderHostProps` and emits the same events as the 2D `FlatRenderHost`.

## Layers

| Folder        | What                                                                     | Depends on                 |
| ------------- | ------------------------------------------------------------------------ | -------------------------- |
| `model/`      | world size, camera, flight, quality budgets, palette from design tokens  | `@modules/renderer`        |
| `core/`       | pure math: world mapping, camera poses, flight easing, projection, stars | `model/`                   |
| `stage/`      | imperative Three.js scene, resource cache, context-loss guard, dispose   | `core/`, `model/`, `three` |
| `components/` | `AdaptiveRenderHost`, `ThreeRenderHost` and its lazy loader              | everything above           |

## Lazy loading

The module index does not import `three`: only `ThreeRenderHost.vue` reaches `stage/`, and the
component is exported through `loadThreeRenderHost()` (a dynamic import). Three.js lands in a
separate chunk that is fetched only when the app picks the 3D mode; Professional and the 2D
mode never load it.

## Adaptive host

Apps use `AdaptiveRenderHost`: the same props plus `mode` (from `resolveRenderMode`). In `2d` it
renders `FlatRenderHost` and never loads Three.js. Otherwise it shows 2D while the 3D chunk loads,
then switches to `ThreeRenderHost`. Any 3D error (chunk load failed, no WebGL, context not
restored) switches the scene to 2D for the rest of the component's life and is re-emitted, so the
app can remember the failed mode. Camera and selection live in props and survive the switch.

## Render host

- **Accessibility.** The canvas is `aria-hidden`; every node is a real HTML button over it,
  moved to the node's projected position after each frame (clamped to the edges, so an
  off-screen node stays reachable). Keyboard model is the same as in 2D.
- **Camera.** The first render and a scene change are a `cut`; a new target is a `flight`
  (`FLIGHT_DURATION_MS`) along an arc — mid-way the camera pulls back by `FLIGHT_ARC_RATIO` of
  the distance — or a `cut` with reduced motion. Escape or a press on the empty scene skips the
  flight: the camera jumps to the target and `flight-done` fires as on arrival. An interrupted
  flight does not report.
- **Galaxy.** Systems get an additive halo (`HALO_SCALE`, `HALO_OPACITY`); the route is a smooth
  Catmull-Rom curve through them; node depth comes from the scene's `z`.
- **Sector and station.** The central body is built from primitives in the scene's `body` colors
  (`light`, `base`, `shadow`; palette defaults without them): a planet is a matte sphere with an
  additive atmosphere, the station is a tilted metal ring with spokes to a glowing hub. A thin
  orbit loop runs through the objects. No textures — the texture budget is zero; the triangle
  budget per preset is `BODY_TRIANGLE_BUDGET` (checked by `bodies.test.ts`).
- **Lighting.** A warm key light from the upper left front (the highlight of the mock-up planets),
  a cool rim light from behind and a weak ambient light (`KEY_LIGHT`, `RIM_LIGHT`).
- **Quality.** `high` / `medium` / `low` change antialiasing, pixel ratio cap, star count and
  sphere segments (`THREE_QUALITY`). A quality change recreates the WebGL context.
- **Frame budget.** The target is 60 FPS (`TARGET_FRAME_MS`). Frame times are sampled only during
  a flight (the idle scene does not redraw) and reviewed when it ends: with at least
  `FRAME_SAMPLE_MIN` samples and a median above `SLOW_FRAME_MS` (~45 FPS) the host steps the
  preset down (`high` → `medium` → `low`) and recreates the scene without a new `flight-done`.
  The limit lives in tab memory (`qualityLimit.ts`), so the next screens start at it; a reload
  resets it. Below `low` the scene stays in 3D.
- **Rendering.** Frames are drawn only when something changes (scene, size, flight).
- **Resources.** Geometries and materials come from a bounded LRU cache
  (`RESOURCE_CACHE_LIMIT`) keyed by shape and size, so scene changes reuse them; the current
  scene's resources are never evicted. Highlighting swaps between two shared materials. The route,
  the central body, the orbit and the stars belong to the scene and are disposed with it. On
  dispose the WebGL context is released at once (`forceContextLoss`): every Space screen creates
  its own scene, and contexts waiting for garbage collection would hit the browser limit (~16).
  `e2e/space/performance.spec.ts` checks that only the current scene keeps a context.
- **Errors.** No WebGL → `error('unsupported')` and no `ready`. A lost context stops the loop and
  waits `CONTEXT_RESTORE_TIMEOUT_MS` for the browser to restore it (Three.js re-uploads resources);
  only if it does not come back → `error('context_lost')`.
