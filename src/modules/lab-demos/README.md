# Lab demos (`@modules/lab-demos`)

Ready-made sandboxes for both apps: Professional (`/lab/:slug`) and Space (Research Station).
Each sandbox wires an experiment module (`@modules/dynamic-form`, `@modules/api-adapter`, …) into
`LabWorkspace` from `@modules/lab` together with its RU/EN texts.

| Folder        | What                                                                      |
| ------------- | ------------------------------------------------------------------------- |
| `model/`      | `LabDemo` IDs, show order `LAB_DEMOS`, content sources, `LabDemoProps`    |
| `components/` | `LabDemoHost` (lazy sandbox by ID) and one wrapper per sandbox with texts |

The app passes `locale`, localized `labels` (`LabLabels`) and owns the workspace tab via
`v-model:tab`. Texts are fixed when a session starts, so re-create the host on locale change
(`:key="locale"`). Only `LabDemoHost` is public: wrappers are loaded lazily.
