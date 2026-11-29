# API Adapter Studio (`@modules/api-adapter`)

Two versions of a synthetic API contract adapted to one domain model, plus a lab experiment built
on it. All data is synthetic and neutral.

## Layers

| Folder        | What                                                                       | Depends on              |
| ------------- | -------------------------------------------------------------------------- | ----------------------- |
| `model/`      | DTO schemas v1/v2 (valibot), domain model, enums, synthetic payloads       | `valibot`               |
| `core/`       | `adaptPayload`, `toRequest`, `normalizeLimits`, `setLimit`, `buildLayers`  | `model/`                |
| `experiment/` | `createApiAdapterExperiment(texts)` — `ExperimentDefinition` for the lab   | `core/`, `@modules/lab` |
| `components/` | `ApiAdapterPreview` — affected layers, transport vs domain, table, request | `@shared/ui`, Vue       |
| `testing/`    | English texts, preview labels and presentation for tests and stories       | `model/`                |

`core/` is internal: the public entry exports the model, the experiment and the component.

## Pipeline

`payload → DTO parser (valibot) → adapter → Allocation → rows (view model)`, and separately
`Allocation → output mapper → request` of the selected contract.

- v1: `units[]` and `valid_from` in Unix seconds; v2: `groups` by category and `validFrom` as an
  ISO timestamp. Both map to the same `Allocation`.
- Normalization: the date keeps only the UTC day, limits are summed per category, sorted, zeros
  dropped. Round trip `Allocation → request → Allocation` is lossless for both contracts; the v2
  time of day is the allowed loss.
- `adaptPayload` never throws: a damaged payload returns `{ ok: false, failure }` with field paths
  (stage `parse`); nothing is rendered from it.
- Intentional semantic change: v2 with `period: "daily"` is a valid shape, but a daily quantity
  cannot be translated into a total without domain knowledge — stage `semantics`, and the domain
  and the view are marked as needing revision.
- `buildLayers` shows which layers differ from the v1 baseline: a shape change touches only
  transport, parser and adapter.

```vue
<lab-workspace … @control-change="experiment.setControl">
  <template #visual>
    <api-adapter-preview :output="snapshot.output" :texts="texts" :labels="previewLabels" />
  </template>
</lab-workspace>
```

where `const experiment = useExperiment(createApiAdapterExperiment(texts))`.
