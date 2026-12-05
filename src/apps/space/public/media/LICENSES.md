# Space media — sources and licenses

Every file here is listed in the asset registry (`src/modules/renderer-three/assets`), which is
the source of truth; `assets.test.ts` checks that this list mentions every registry file. Only
public domain and CC0 assets are allowed. Planet maps are grayscale (luminance stretched to the
full range) and resized to 2048×1024 (`*-2k`) and 1024×512 (`*-1k`); the app paints them in its
own palette. Moon maps of small bodies are half that size: 1024×512 (`*-1k`) and 512×256 (`*-512`).
Models are glTF binaries from NASA 3D Resources ("free and without copyright"): the Draco mesh
compression of the originals is decoded into plain geometry (positions, normals, indices),
materials and nodes are kept as they were; the app recolors them.

| Files                                | Original                                                                                                                                                   | Author                                                                                      | License              |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | -------------------- |
| `moon-2k.webp`, `moon-1k.webp`       | [CGI Moon Kit — LROC color map](https://svs.gsfc.nasa.gov/4720/)                                                                                           | NASA's Scientific Visualization Studio                                                      | Public domain (NASA) |
| `mercury-2k.webp`, `mercury-1k.webp` | [Enhanced Color Mercury Map, PIA17386](https://science.nasa.gov/photojournal/enhanced-color-mercury-map/)                                                  | NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington | Public domain (NASA) |
| `jupiter-2k.webp`, `jupiter-1k.webp` | [Cassini's Best Maps of Jupiter — Cylindrical Map, PIA07782](https://science.nasa.gov/photojournal/cassinis-best-maps-of-jupiter-cylindrical-map/)         | NASA/JPL/Space Science Institute                                                            | Public domain (NASA) |
| `earth-2k.webp`, `earth-1k.webp`     | [Blue Marble, 2048×1024](https://svs.gsfc.nasa.gov/2915/)                                                                                                  | NASA's Scientific Visualization Studio                                                      | Public domain (NASA) |
| `mimas-1k.webp`, `mimas-512.webp`    | [Mimas Global Map — June 2017, PIA17214](https://images.nasa.gov/details/PIA17214)                                                                         | NASA/JPL-Caltech/Space Science Institute                                                    | Public domain (NASA) |
| `space-shuttle.glb`                  | [Space Shuttle (B)](<https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Space%20Shuttle%20(B)>)                                             | NASA (NASA 3D Resources)                                                                    | Public domain (NASA) |
| `iss.glb`                            | [International Space Station (ISS) (A)](<https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/International%20Space%20Station%20(ISS)%20(A)>) | NASA (NASA 3D Resources)                                                                    | Public domain (NASA) |
