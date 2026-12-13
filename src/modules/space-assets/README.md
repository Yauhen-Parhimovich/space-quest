# Space Assets (`@modules/space-assets`)

Registry of the pictures Space draws: painted backdrops of the screens and the layers of the
flight behind the ship. Pure data and math, no Vue and no DOM, so scripts load it without the app.

## Layers

| Folder      | What                                                                        | Depends on  |
| ----------- | --------------------------------------------------------------------------- | ----------- |
| `registry/` | asset registry (files per tier, source, license), traffic budgets, ids      | —           |
| `backdrop/` | backdrop frames (size, crop, anchor points), cover math, frame → screen map | `registry/` |

## Registry

`SPACE_ASSETS` lists every file: a file per tier (`full` for `high`/`medium`, `light` with a
smaller width for `low`), the source, the author and the license (`AssetLicense`). Third-party
files may only be public domain or CC0, checked at the source before the entry is added; the art
made for the project is `PROJECT_ART`. Files live in `src/apps/space/public/media/` and are
served from `/space/media/` (not `/space/assets/`: that path holds hashed chunks cached as
`immutable`). Pictures are WebP; `public/media/LICENSES.md` lists every file with its source, and
the registry test keeps both in sync.

A painted backdrop may carry live layers (`layers`: a plane mask and inpainted plates at half
width, full tier only) for `@modules/live-backdrop`; `listAssetFiles` lists them with the picture.

`npm run size:check` sums the registry files per tier against `ASSET_TRAFFIC_BUDGET_KIB` and fails
on a missing file.

## Backdrops

Painted backdrops are full-screen pictures under the HUD. `SPACE_BACKDROPS` holds the source size,
the desktop crop as in the mockups, the base tone (loading and error states) and the map of anchor
points (frame fractions, filled in order per slot; unused points stay hidden). `getBackdropView`
covers an area with the crop (`object-fit: cover`, an optional focus point for the mobile frame)
and `toScreenPoint` turns frame fractions into area pixels. The app shows them as plain `<img>`
elements (`PaintedBackdrop`), so every render mode shows them without WebGL.
