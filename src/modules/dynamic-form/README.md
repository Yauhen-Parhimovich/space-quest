# Dynamic Form Engine (`@modules/dynamic-form`)

Multi-step form engine with dependent rules, cross-field invariants and create / edit / copy
semantics, plus a lab experiment built on it. All data is synthetic and neutral.

## Layers

| Folder        | What                                                                   | Depends on           |
| ------------- | ---------------------------------------------------------------------- | -------------------- |
| `model/`      | engine types (`FormSchema`, `FormRule`, `FormEvaluation`), enums       | `@modules/lab` types |
| `core/`       | `evaluateForm`, `buildRecord`, plan schema — framework-agnostic, pure  | `model/`             |
| `experiment/` | `createPlanFormExperiment(texts)` — `ExperimentDefinition` for the lab | `core/`              |
| `components/` | `PlanFormPreview` — step progress, check result, record to save        | `@shared/ui`, Vue    |
| `testing/`    | English texts, preview labels and presentation for tests and stories   | `model/`             |

`core/` is internal: the public entry exports the model, the experiment and the component.

## Engine

- `FormSchema` declares ordered `steps`, `rules` and an optional `copy(values)`.
- A rule belongs to a step, optionally highlights a field, has a severity and may be limited to
  some modes; `test(values, { mode, status })` returns `true` when the rule is violated.
- `evaluateForm` checks the whole form and computes the real step: moving forward is allowed only
  when no previous step has errors, so cross-field invariants are checked before each transition.
  `canSubmit` — last step reached and no errors; warnings never block.
- `buildRecord`: create → new draft; edit → same id and status; copy → new draft with
  `schema.copy` values, the source status is not carried over.

## Plan configuration experiment

Steps `parameters → limits → review`. Rules: name required; an archived record cannot be edited
(copying is allowed); the limit cap depends on the plan (standard 20, premium 50); resources must
not exceed the limit; usage ≥ 90% is a warning. A copy gets a localized suffix, shortening the
base name to fit the max length.

```vue
<lab-workspace … @control-change="experiment.setControl">
  <template #visual>
    <plan-form-preview :output="snapshot.output" :texts="texts" :labels="previewLabels" />
  </template>
</lab-workspace>
```

where `const experiment = useExperiment(createPlanFormExperiment(texts))`. Texts and labels are
passed in already localized by the app.
