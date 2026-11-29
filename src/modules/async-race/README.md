# Async Race (`@modules/async-race`)

Search-as-you-type sends two requests (`ap`, then `apple`) whose responses come back with
artificial delays, plus a lab experiment built on it (KB L02). All data and timing are synthetic.

## Layers

| Folder        | What                                                                  | Depends on              |
| ------------- | --------------------------------------------------------------------- | ----------------------- |
| `model/`      | Strategies, events, requests, catalogue, `AsyncRaceInput`/`Output`    | —                       |
| `core/`       | `buildRequests`, `simulateRace`, `searchCatalog` — pure, no timers    | `model/`                |
| `loader/`     | `createSearchLoader(fetcher, strategy, onResult)` — real async loader | `model/`                |
| `experiment/` | `createAsyncRaceExperiment(texts)` — `ExperimentDefinition`           | `core/`, `@modules/lab` |
| `components/` | `AsyncRacePreview` — input vs shown results, request lanes, event log | `@shared/ui`, Vue       |
| `testing/`    | English texts, preview labels and presentation for tests and stories  | `model/`                |

`core/` is internal: the public entry exports the model, the loader, the experiment and the
component.

## Behaviour

- `baseline` applies every response: a slow old response overwrites a fresh one (stale screen).
- `latest-wins` remembers the latest request id and drops responses to older requests; the old
  response is still downloaded (reported as a warning).
- `abort` also cancels the previous request with `AbortController` when a new one starts; an
  aborted request is not an error.
- `simulateRace` follows the same rules as `createSearchLoader` on a virtual clock, so the sandbox
  is deterministic; the loader itself is tested with fake timers. Ties: a request sent at the
  exact moment an older response arrives does not supersede it.
