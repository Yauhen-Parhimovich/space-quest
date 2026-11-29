# Mapper Round-trip (`@modules/mapper-roundtrip`)

A synthetic API DTO goes through a pure mapper into a form model and back, checked the way unit
tests check mappers: a fixture expectation and a round-trip. A lab experiment is built on it
(KB L03). All data is synthetic and neutral.

## Layers

| Folder        | What                                                                     | Depends on              |
| ------------- | ------------------------------------------------------------------------ | ----------------------- |
| `model/`      | `OfferDto` (API), `OfferForm` (domain), enums, payloads and expectations | —                       |
| `core/`       | `createOfferMapper(currencies)`, naive mapper, checks, `diffValues`      | `model/`                |
| `experiment/` | `createMapperExperiment(texts)` — `ExperimentDefinition`                 | `core/`, `@modules/lab` |
| `components/` | `MapperPreview` — DTO in / form / DTO out, checks, normalization diff    | `@shared/ui`, Vue       |
| `testing/`    | English texts, preview labels and presentation for tests and stories     | `model/`                |

`core/` is internal: the public entry exports the model, the experiment and the component.

## Behaviour

- The mapper is pure: the currency dictionary is an argument, there is no global store.
- `toForm` returns a typed `MapperResult`: an unknown status, currency or date is an error with
  a DTO path, never an exception or a silent fallback.
- Normalization: trimmed title, UTC dates without milliseconds, tags trimmed, deduplicated and
  sorted; money is scaled by the currency's minor units and rounded on the way back.
- Checks: the result matches the fixture; DTO → form → DTO keeps the data (only paths the mapper
  normalizes may change, `MAPPER_NORMALIZED`). The naive mapper shows why both are needed: `×100`
  without rounding turns 1999 into 1998.9999999999998 on the way back, while a wrong scale for
  a currency without decimals round-trips fine and only the fixture catches it.
