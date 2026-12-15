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
Live backdrop layers (`*-layers-836`, `*-plate-*-836`, 2026-12-13) are derived from the project
art above: a depth map (Depth Anything V2 Small) and hand-fitted shapes give the plane masks, the
plates are the picture with the near / mid objects removed and inpainted (LaMa). WebP 836 px
wide; the mask is lossless RGBA.

| Files                                                                                                            | Original                                                           | Author                              | License     |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------- | ----------- |
| `station-forge-1672.webp`, `station-forge-960.webp`                                                              | Station backdrop — forge                                           | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-helix-1672.webp`, `station-helix-960.webp`                                                              | Station backdrop — helix                                           | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-chronos-1672.webp`, `station-chronos-960.webp`                                                          | Station backdrop — chronos                                         | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-asterion-1672.webp`, `station-asterion-960.webp`                                                        | Station backdrop — asterion                                        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-nexus-1672.webp`, `station-nexus-960.webp`                                                              | Station backdrop — nexus                                           | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-relay-1672.webp`, `station-relay-960.webp`                                                              | Station backdrop — relay                                           | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-echo-1672.webp`, `station-echo-960.webp`                                                                | Station backdrop — echo                                            | Dev Quest author (ChatGPT / Gemini) | Project art |
| `galaxy-system-1672.webp`, `galaxy-system-960.webp`                                                              | Galaxy backdrop — star system with stations                        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `galaxy-system-layers-836.webp`, `galaxy-system-plate-far-836.webp`                                              | Live layers — derived from `galaxy-system-1672.webp`, inpainted    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-forge-layers-836.webp`, `station-forge-plate-mid-836.webp`, `station-forge-plate-far-836.webp`          | Live layers — derived from `station-forge-1672.webp`, inpainted    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-helix-layers-836.webp`, `station-helix-plate-mid-836.webp`, `station-helix-plate-far-836.webp`          | Live layers — derived from `station-helix-1672.webp`, inpainted    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-echo-layers-836.webp`, `station-echo-plate-mid-836.webp`, `station-echo-plate-far-836.webp`             | Live layers — derived from `station-echo-1672.webp`, inpainted     | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-chronos-layers-836.webp`, `station-chronos-plate-mid-836.webp`, `station-chronos-plate-far-836.webp`    | Live layers — derived from `station-chronos-1672.webp`, inpainted  | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-asterion-layers-836.webp`, `station-asterion-plate-mid-836.webp`, `station-asterion-plate-far-836.webp` | Live layers — derived from `station-asterion-1672.webp`, inpainted | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-nexus-layers-836.webp`, `station-nexus-plate-mid-836.webp`, `station-nexus-plate-far-836.webp`          | Live layers — derived from `station-nexus-1672.webp`, inpainted    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `station-relay-layers-836.webp`, `station-relay-plate-mid-836.webp`, `station-relay-plate-far-836.webp`          | Live layers — derived from `station-relay-1672.webp`, inpainted    | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-lab-layers-836.webp`, `room-lab-plate-mid-836.webp`, `room-lab-plate-far-836.webp`                         | Live layers — derived from `room-lab-1536.webp`, inpainted         | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-01-layers-836.webp`, `room-g-01-plate-mid-836.webp`, `room-g-01-plate-far-836.webp`                      | Live layers — derived from `room-g-01-1672.webp`, inpainted        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-02-layers-836.webp`, `room-g-02-plate-mid-836.webp`, `room-g-02-plate-far-836.webp`                      | Live layers — derived from `room-g-02-1672.webp`, inpainted        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-03-layers-836.webp`, `room-g-03-plate-mid-836.webp`, `room-g-03-plate-far-836.webp`                      | Live layers — derived from `room-g-03-1672.webp`, inpainted        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-04-layers-836.webp`, `room-g-04-plate-mid-836.webp`, `room-g-04-plate-far-836.webp`                      | Live layers — derived from `room-g-04-1672.webp`, inpainted        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-05-layers-836.webp`, `room-g-05-plate-mid-836.webp`, `room-g-05-plate-far-836.webp`                      | Live layers — derived from `room-g-05-1672.webp`, inpainted        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-06-layers-836.webp`, `room-g-06-plate-mid-836.webp`, `room-g-06-plate-far-836.webp`                      | Live layers — derived from `room-g-06-1672.webp`, inpainted        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-01-layers-836.webp`, `room-h-01-plate-mid-836.webp`, `room-h-01-plate-far-836.webp`                      | Live layers — derived from `room-h-01-1672.webp`, inpainted        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-02-layers-836.webp`, `room-h-02-plate-mid-836.webp`, `room-h-02-plate-far-836.webp`                      | Live layers — derived from `room-h-02-1672.webp`, inpainted        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-03-layers-836.webp`, `room-h-03-plate-mid-836.webp`, `room-h-03-plate-far-836.webp`                      | Live layers — derived from `room-h-03-1672.webp`, inpainted        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-04-layers-836.webp`, `room-h-04-plate-mid-836.webp`, `room-h-04-plate-far-836.webp`                      | Live layers — derived from `room-h-04-1672.webp`, inpainted        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-lab-1536.webp`, `room-lab-960.webp`                                                                        | Room backdrop — lab                                                | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-01-1672.webp`, `room-g-01-960.webp`                                                                      | Mission lab — G-01                                                 | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-02-1672.webp`, `room-g-02-960.webp`                                                                      | Mission lab — G-02                                                 | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-03-1672.webp`, `room-g-03-960.webp`                                                                      | Mission lab — G-03                                                 | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-04-1672.webp`, `room-g-04-960.webp`                                                                      | Mission lab — G-04                                                 | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-05-1672.webp`, `room-g-05-960.webp`                                                                      | Mission lab — G-05                                                 | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-g-06-1672.webp`, `room-g-06-960.webp`                                                                      | Mission lab — G-06                                                 | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-01-1672.webp`, `room-h-01-960.webp`                                                                      | Mission lab — H-01                                                 | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-02-1672.webp`, `room-h-02-960.webp`                                                                      | Mission lab — H-02                                                 | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-03-1672.webp`, `room-h-03-960.webp`                                                                      | Mission lab — H-03                                                 | Dev Quest author (ChatGPT / Gemini) | Project art |
| `room-h-04-1672.webp`, `room-h-04-960.webp`                                                                      | Mission lab — H-04                                                 | Dev Quest author (ChatGPT / Gemini) | Project art |
| `vista-planet-1536.webp`, `vista-planet-960.webp`                                                                | Vista backdrop — planet                                            | Dev Quest author (ChatGPT / Gemini) | Project art |
| `ship-dq01-1280.webp`, `ship-dq01-800.webp`                                                                      | Flight layer — ship DQ-01                                          | Dev Quest author (ChatGPT / Gemini) | Project art |
| `ship-sky-1763.webp`, `ship-sky-960.webp`                                                                        | Flight layer — sky panorama                                        | Dev Quest author (ChatGPT / Gemini) | Project art |
| `ship-asteroids-960.webp`, `ship-asteroids-480.webp`                                                             | Flight layer — asteroids                                           | Dev Quest author (ChatGPT / Gemini) | Project art |
