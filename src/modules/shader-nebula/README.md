# Shader Nebula (`@modules/shader-nebula`)

A procedural nebula drawn by one WebGL 1 fragment shader without libraries, plus a lab experiment
built on it (L13, the creative wing of the station). Nothing is loaded: the picture is pure maths.

## Layers

| Folder        | What                                                             | Depends on              |
| ------------- | ---------------------------------------------------------------- | ----------------------- |
| `model/`      | `NebulaInput`, slider limits, output and frame types             | —                       |
| `core/`       | `buildNebulaOutput` — uniform values and noise samples per pixel | `model/`                |
| `shader/`     | GLSL sources; the "Code" tab shows the same text                 | —                       |
| `engine/`     | `createNebulaRenderer(canvas)`                                   | `shader/`, shared WebGL |
| `experiment/` | `createNebulaExperiment(texts)` — sliders and fixtures           | `core/`, `@modules/lab` |
| `components/` | `NebulaPreview` — canvas, frame loop, fallback text              | `engine/`, Vue          |
| `testing/`    | English texts for tests                                          | `model/`                |

`core/` and `engine/` are internal.

## Frame loop

Runs only while something moves: speed above zero, visible tab, no `prefers-reduced-motion`.
Otherwise one frame is drawn per change of settings or size. The phase accumulates per frame, so a
speed change never makes the picture jump. Pixel ratio is capped at 1.5. No WebGL, a shader error or
a lost context replaces the canvas with a text.
