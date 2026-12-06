# Renderer Three (`@modules/renderer-three`)

The 3D implementation of the renderer contract (`@modules/renderer`) on plain Three.js. It
takes the same `RenderHostProps` and emits the same events as the 2D `FlatRenderHost`.

## Layers

| Folder        | What                                                                     | Depends on                 |
| ------------- | ------------------------------------------------------------------------ | -------------------------- |
| `assets/`     | asset registry (files per tier, source, license), traffic budgets        | —                          |
| `model/`      | world size, camera, flight, quality budgets, palette from design tokens  | `@modules/renderer`        |
| `core/`       | pure math: world mapping, camera poses, flight easing, projection, stars | `model/`                   |
| `stage/`      | imperative Three.js scene, resource cache, context-loss guard, dispose   | `core/`, `model/`, `three` |
| `components/` | `AdaptiveRenderHost`, `ThreeRenderHost` and its lazy loader              | everything above           |

## Lazy loading

The module index does not import `three`: only `ThreeRenderHost.vue` reaches `stage/`, and the
component is exported through `loadThreeRenderHost()` (a dynamic import). Three.js lands in a
separate chunk that is fetched only when the app picks the 3D mode; Professional and the 2D
mode never load it.

## Assets

Real textures and models (stage 9) are listed in the registry `assets/` (`SPACE_ASSETS`): every
entry has a file per tier (`full` for `high`/`medium`, `light` with smaller textures for `low` —
`ThreeQuality.assetTier`), the source page, the author and the license — only public domain or
CC0 (`AssetLicense`), checked at the source before the entry is added. Files live in
`src/apps/space/public/media/` and are served from `/space/media/` (not `/space/assets/`: that
path holds hashed chunks cached as `immutable`). Textures are WebP, models are glTF binaries
(`.glb`, meshopt or plain geometry); the registry test enforces the formats. Draco is not
decoded by the app: Draco originals are converted to plain geometry before they are added.

Painted backdrops (stage 9.R, kind `painting`) are full-screen pictures under the live scene:
the station art made for the project (`AssetLicense.PROJECT_ART`, the only non-PD/CC0 license).
`SPACE_BACKDROPS` holds the source size, the desktop crop as in the mockups and the map of anchor
points (frame fractions, filled in order per slot; unused points stay hidden).
`getBackdropView` covers an area with the crop (`object-fit: cover`, an optional focus point
for the mobile frame) and `toScreenPoint` turns frame fractions into area pixels. They are plain
`<img>` elements in the app (`PaintedBackdrop`), so the 2D mode shows them without WebGL.

`stage/assetLoader.ts` loads them lazily: one request per asset (repeated calls share the
promise), color maps are marked sRGB, data maps stay linear. The glTF loader and the meshopt
decoder are separate chunks fetched with the first model. A missing entry or a failed load is a
warning and `undefined`, never an exception: the object keeps its procedural look, which is also
what is shown while the file is loading. Everything loaded is disposed with the stage (model
textures too); a file that arrives after dispose is disposed on arrival.

Planet maps (`PlanetMap`: Moon, Mercury, Jupiter, Earth — NASA, public domain) are grayscale
luminance maps (`data-map`, linear). The scene paints them in the body palette: dark → `shadow`,
middle → `base`, bright → `light`, so a sector keeps its colors and one map serves several
systems (the seed turns the planet a different side to the viewer). `public/media/LICENSES.md`
lists every file with its source; the registry test keeps it in sync. Moon maps (`MoonMap`:
Mimas, Cassini — NASA, public domain) are the same kind of luminance map at half the size
(1024×512 / 512×256): moons are small on screen. Models (`SpaceModel`: Space Shuttle and ISS
from NASA 3D Resources — public domain) are loaded only on presets with `ThreeQuality.models`
(`high`, `medium`); `low` keeps the procedural ship and station and fetches nothing. A model is
shared by the loader: the scene places clones whose geometries stay owned by the loader
(`disposeObject(object, shared)` skips them) and gives them its own materials.
`MODEL_TRIANGLE_BUDGET` is checked on the real files (`models.test.ts` parses them).

`npm run size:check` sums the registry files per tier against `ASSET_TRAFFIC_BUDGET_KIB` and fails
on a missing file. The module `assets/` imports nothing, so the script loads it without Vue.

## Backdrop and post-processing

`stage/backdrop.ts` builds the sky: a nebula on a sphere around the whole scene (drawn from the
inside, procedural value-noise clouds in a warm accent tone and a cool one, no texture traffic;
octaves per preset — `ThreeQuality.nebulaOctaves`) and stars in depth layers (`STAR_LAYERS`):
near stars are bigger and brighter and shift more when the camera moves (parallax), brightness
inside a layer follows a power law — many dim stars, a few bright ones.

`stage/postprocessing.ts` renders the frame. With `ThreeQuality.bloom` (`high`, `medium`) the
scene goes through `EffectComposer`: bloom above `BLOOM.threshold`, then neutral tone mapping
(palette colors barely shift) and sRGB output. The galaxy route and the camera target are
brighter by `GLOW` so they cross the threshold and glow. On `low` the frame is rendered directly,
without tone mapping, extra passes or buffers.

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
- **Node shapes.** A node with `shape` gets its own look instead of the shared sphere
  (`stage/smallBodies.ts`): `moon` — a sphere turned by `seed`, the moon map lands in its surface
  when loaded (plain gray until then or on a failed load); `asteroid` — an icosahedron whose
  vertices are displaced by direction (seamless) with seeded sine waves, squashed and flat-shaded;
  `signal` — a dark core with a cold glow, a halo and three tilted wave rings. Shaped bodies own
  their geometries and materials (disposed with the scene); the selection lights their surface
  in the target color. `SMALL_BODY_TRIANGLE_BUDGET` caps them per preset.
- **Sector and station.** The central body is built from primitives in the scene's `body` colors
  (`light`, `base`, `shadow`; palette defaults without them). A planet is a sphere with a
  procedural surface pattern (`body.surface`: `terrestrial` continents and polar ice, `gas` bands,
  `barren` rock with crater ridges; plain without it), optional clouds and tilted rings, and an
  atmosphere: the disk edge glows in the `light` color (fresnel term added to the emissive light
  in the surface shader) and a halo around the disk fades out to its outer border (back side of a
  slightly larger sphere, `ATMOSPHERE_GLOW`). With `body.map` the stage loads the planet map and,
  when it arrives (and the scene is still the same), replaces the planet with a textured one
  (`SURFACE_MAP` branch); until then and on a failed load the procedural pattern stays. Patterns
  are value-noise fbm in object space, injected into the standard material through
  `onBeforeCompile` (`stage/surfaces.ts`), so lighting stays standard; the shader branch is a `SURFACE_<PATTERN>` define, the octave count follows the quality preset, and
  `body.seed` shifts the noise so every system looks its own. The station is a tilted metal ring
  with spokes to a glowing hub; above the `low` preset it also gets a spine with solar panels and
  a module at every spoke. With models the ISS replaces the ring once loaded (and the scene is
  still the same): fitted to `STATION_MODEL_SPAN` of the ring diameter, tilted like the ring, its
  materials tinted with `body.light` and lit with `body.shadow`; bay lights run along the truss
  and the beacon mast rises above the model. A thin orbit loop runs through the objects. The triangle budget per preset is `BODY_TRIANGLE_BUDGET`
  (checked by `bodies.test.ts` on the heaviest planet: pattern, clouds and rings).
- **Ship.** Free flight draws a ship from primitives (`stage/ship.ts`): a flattened cone hull and
  swept wings in the hull material (its color is the ship paint), a canopy and two engine lights
  with additive halos. With models the shuttle replaces the primitives inside the same group
  (position, heading and visibility stay): fitted to the hull length, turned nose up
  (`SHIP_MODEL_TURN`), every mesh in the hull material, two engine lights at the tail. The engine
  trail is a line along the last points of the path.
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
