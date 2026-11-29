# Contract Drift (`@modules/contract-drift`)

A synthetic API response checked against a valibot schema the client type is inferred from, plus
a lab experiment built on it (KB L01). All data is synthetic and neutral.

## Layers

| Folder        | What                                                                      | Depends on              |
| ------------- | ------------------------------------------------------------------------- | ----------------------- |
| `model/`      | `TicketSchema` (+ strict), `TicketDto` via `InferOutput`, enums, payloads | `valibot`               |
| `core/`       | `checkContract`, `getDecision`, `buildRows`                               | `model/`                |
| `experiment/` | `createContractDriftExperiment(texts)` — `ExperimentDefinition`           | `core/`, `@modules/lab` |
| `components/` | `ContractDriftPreview` — response, ticket card, contract report           | `@shared/ui`, Vue       |
| `testing/`    | English texts, preview labels and presentation for tests and stories      | `model/`                |

`core/` is internal: the public entry exports the model, the experiment and the component.

## Behaviour

- `checkContract(payload, strict)` never throws: every violation comes with a path and a kind
  (`missing`, `invalid`, `unknown`), plus the valid fields and the whole ticket when nothing is
  fatal. Each field is checked by its own schema from `TicketSchema.entries`, so the client knows
  which fields are safe to show.
- Unknown keys are stripped and reported; with `strict` they are fatal (`v.strictObject`).
- Blocking mode renders nothing from an invalid response (snapshot issues are errors). Diagnostic
  mode renders valid fields with a fallback for the rest and keeps the UI alive (warnings).
- Drift variants: field removed, type changed, new enum value, field renamed (missing + unknown),
  key added.
