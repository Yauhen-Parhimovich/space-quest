# Space media — sources and licenses

Every file here is listed in the asset registry (`src/modules/space-assets/registry`), which is
the source of truth; `assets.test.ts` checks that this list mentions every registry file. Only
public domain and CC0 assets are allowed, plus art made for the project by its author.
Station backdrops are AI art generated for the project by its author (ChatGPT / Gemini) on
2026-12-06 (ECHO on 2026-12-07): WebP at the original width (`*-1672`) and 960 px wide (`*-960`).
The galaxy star system is AI art generated for the project by its author (ChatGPT / Gemini) on
2026-12-07: WebP 1672 px (`*-1672`) and 960 px wide (`*-960`).
Flight layers (ship DQ-01 on a transparent background, a horizontally seamless sky panorama and
a 3×2 sheet of asteroids) are AI art generated for the project by its author (ChatGPT) on
2026-12-09; backgrounds cut out and the panorama seam crossfaded by a script. WebP, width in the
file name.
Mission labs (one room per case, `room-g-*`, `room-h-*`) are AI art generated for the project by
its author (ChatGPT) on 2026-12-13 (`room-g-*`), 2026-12-14 (`room-h-*`) and 2026-12-15
(`room-g-04`, `room-h-04`): WebP 1672 px (`*-1672`) and 960 px wide (`*-960`).
Live backdrop masks (`*-layers-836`, 2026-12-13) are derived from the project art above: a depth
map (Depth Anything V2 Small) and hand-fitted shapes give the plane masks. Lossless RGBA WebP,
836 px wide.
Mission holograms (`hologram-*`) are AI art generated for the project by its author (ChatGPT) on
2026-12-26…2026-12-29 (all 10 cases): a glowing metaphor
of the case on pure black, laid over its lab with `screen` blending. WebP 816 px (`*-816`) and 480 px wide (`*-480`).

| Files                                                     | Original                                              | Author                              | License     |
| --------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------- | ----------- |
| `station-forge-1672.webp`, `station-forge-960.webp`       | Station backdrop — forge                              | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-helix-1672.webp`, `station-helix-960.webp`       | Station backdrop — helix                              | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-chronos-1672.webp`, `station-chronos-960.webp`   | Station backdrop — chronos                            | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-asterion-1672.webp`, `station-asterion-960.webp` | Station backdrop — asterion                           | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-nexus-1672.webp`, `station-nexus-960.webp`       | Station backdrop — nexus                              | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-relay-1672.webp`, `station-relay-960.webp`       | Station backdrop — relay                              | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-echo-1672.webp`, `station-echo-960.webp`         | Station backdrop — echo                               | Dev Quest author (ChatGPT / Gemini) | Project art |
| `galaxy-system-1672.webp`, `galaxy-system-960.webp`       | Galaxy backdrop — star system with stations           | Dev Quest author (ChatGPT / Gemini) | Project art |
| `galaxy-system-layers-836.webp`                           | Live mask — derived from `galaxy-system-1672.webp`    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-forge-layers-836.webp`                           | Live mask — derived from `station-forge-1672.webp`    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-helix-layers-836.webp`                           | Live mask — derived from `station-helix-1672.webp`    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-echo-layers-836.webp`                            | Live mask — derived from `station-echo-1672.webp`     | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-chronos-layers-836.webp`                         | Live mask — derived from `station-chronos-1672.webp`  | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-asterion-layers-836.webp`                        | Live mask — derived from `station-asterion-1672.webp` | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-nexus-layers-836.webp`                           | Live mask — derived from `station-nexus-1672.webp`    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-relay-layers-836.webp`                           | Live mask — derived from `station-relay-1672.webp`    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-lab-layers-836.webp`                                | Live mask — derived from `room-lab-1536.webp`         | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-01-layers-836.webp`                               | Live mask — derived from `room-g-01-1672.webp`        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-02-layers-836.webp`                               | Live mask — derived from `room-g-02-1672.webp`        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-03-layers-836.webp`                               | Live mask — derived from `room-g-03-1672.webp`        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-04-layers-836.webp`                               | Live mask — derived from `room-g-04-1672.webp`        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-05-layers-836.webp`                               | Live mask — derived from `room-g-05-1672.webp`        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-06-layers-836.webp`                               | Live mask — derived from `room-g-06-1672.webp`        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-01-layers-836.webp`                               | Live mask — derived from `room-h-01-1672.webp`        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-02-layers-836.webp`                               | Live mask — derived from `room-h-02-1672.webp`        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-03-layers-836.webp`                               | Live mask — derived from `room-h-03-1672.webp`        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-04-layers-836.webp`                               | Live mask — derived from `room-h-04-1672.webp`        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-lab-1536.webp`, `room-lab-960.webp`                 | Room backdrop — lab                                   | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-01-1672.webp`, `room-g-01-960.webp`               | Mission lab — G-01                                    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-02-1672.webp`, `room-g-02-960.webp`               | Mission lab — G-02                                    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-03-1672.webp`, `room-g-03-960.webp`               | Mission lab — G-03                                    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-04-1672.webp`, `room-g-04-960.webp`               | Mission lab — G-04                                    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-05-1672.webp`, `room-g-05-960.webp`               | Mission lab — G-05                                    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-06-1672.webp`, `room-g-06-960.webp`               | Mission lab — G-06                                    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-01-1672.webp`, `room-h-01-960.webp`               | Mission lab — H-01                                    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-02-1672.webp`, `room-h-02-960.webp`               | Mission lab — H-02                                    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-03-1672.webp`, `room-h-03-960.webp`               | Mission lab — H-03                                    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-04-1672.webp`, `room-h-04-960.webp`               | Mission lab — H-04                                    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `hologram-g-01-816.webp`, `hologram-g-01-480.webp`        | Mission hologram — G-01                               | Dev Quest author (ChatGPT / Gemini) | Project art |
| `hologram-g-02-816.webp`, `hologram-g-02-480.webp`        | Mission hologram — G-02                               | Dev Quest author (ChatGPT / Gemini) | Project art |
| `hologram-g-03-816.webp`, `hologram-g-03-480.webp`        | Mission hologram — G-03                               | Dev Quest author (ChatGPT / Gemini) | Project art |
| `hologram-g-04-816.webp`, `hologram-g-04-480.webp`        | Mission hologram — G-04                               | Dev Quest author (ChatGPT / Gemini) | Project art |
| `hologram-g-05-816.webp`, `hologram-g-05-480.webp`        | Mission hologram — G-05                               | Dev Quest author (ChatGPT / Gemini) | Project art |
| `hologram-g-06-816.webp`, `hologram-g-06-480.webp`        | Mission hologram — G-06                               | Dev Quest author (ChatGPT / Gemini) | Project art |
| `hologram-h-01-816.webp`, `hologram-h-01-480.webp`        | Mission hologram — H-01                               | Dev Quest author (ChatGPT / Gemini) | Project art |
| `hologram-h-02-816.webp`, `hologram-h-02-480.webp`        | Mission hologram — H-02                               | Dev Quest author (ChatGPT / Gemini) | Project art |
| `hologram-h-03-816.webp`, `hologram-h-03-480.webp`        | Mission hologram — H-03                               | Dev Quest author (ChatGPT / Gemini) | Project art |
| `hologram-h-04-816.webp`, `hologram-h-04-480.webp`        | Mission hologram — H-04                               | Dev Quest author (ChatGPT / Gemini) | Project art |
| `vista-planet-1536.webp`, `vista-planet-960.webp`         | Vista backdrop — planet                               | Dev Quest author (ChatGPT / Gemini) | Project art |
| `ship-dq01-rear-940.webp`, `ship-dq01-rear-600.webp`      | Flight layer — ship DQ-01, rear view                  | Dev Quest author (ChatGPT / Gemini) | Project art |
| `ship-sky-1763.webp`, `ship-sky-960.webp`                 | Flight layer — sky panorama                           | Dev Quest author (ChatGPT / Gemini) | Project art |
| `ship-asteroids-960.webp`, `ship-asteroids-480.webp`      | Flight layer — asteroids                              | Dev Quest author (ChatGPT / Gemini) | Project art |
