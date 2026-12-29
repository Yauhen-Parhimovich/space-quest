# Lab engine (`@modules/lab`)

Shared contract and runtime for lab experiments, used by both apps (`/lab/:slug` in Professional,
Research Station in Space). All experiment data is synthetic.

## Layers

| Folder         | What                                                                     | Depends on        |
| -------------- | ------------------------------------------------------------------------ | ----------------- |
| `model/`       | types and const enums: definition, controls, fixtures, snapshot, labels  | —                 |
| `core/`        | `createExperimentSession`, `toControlValue` — framework-agnostic runtime | `model/`          |
| `composables/` | `useExperiment` — session snapshot in a `shallowRef`                     | `core/`, Vue      |
| `components/`  | `LabWorkspace`, `LabControls`, `LabStateInspector`                       | `@shared/ui`, Vue |
| `testing/`     | demo experiment, presentation and labels for tests and stories           | `model/`          |

## Experiment contract

An `ExperimentDefinition<TInput, TOutput>` describes behaviour only:

- `controls` — `number | select | toggle | text`; a control id is tied to an input key of the
  matching type (a number control can only point at a `number` field). A number control with
  `slider` is a range input applied while dragging.
- `fixtures` — named synthetic inputs; the first one is the default and the target of `reset`.
- `evaluate(input)` — pure and total: returns `{ output, issues }`. An `error` issue makes the
  snapshot invalid, a `warning` does not; `controlId` links an issue to its field.

The session normalizes raw UI values (numbers are clamped and snapped to `step`, unknown
options are rejected), produces an immutable `ExperimentSnapshot` per action and keeps the
last `LOG_LIMIT` actions for the state inspector.

Texts (`ExperimentPresentation`, `LabLabels`) are passed in already localized by the app.

## Usage

```vue
<lab-workspace
  v-model:tab="tab"
  :definition="experiment.definition"
  :snapshot="snapshot"
  :presentation="presentation"
  :labels="labels"
  @control-change="experiment.setControl"
  @fixture-select="experiment.loadFixture"
  @reset="experiment.reset"
>
  <template #visual="{ snapshot }">…</template>
</lab-workspace>
```

where `const experiment = useExperiment(definition)` and `const { snapshot } = experiment`.
Bind `tab` to the URL hash in the app for deep links.
