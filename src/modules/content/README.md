# Content model (`@modules/content`)

Public content model shared by both apps: [Valibot](https://valibot.dev) schemas and the types
inferred from them. No dependencies besides Valibot.

## Model

| Entity          | ID                         | Owns relations to                              |
| --------------- | -------------------------- | ---------------------------------------------- |
| `Profile`       | —                          | contacts                                       |
| `Experience`    | slug                       | cases                                          |
| `CaseStudy`     | `G-01…` / `H-01…`          | competencies, solutions, labs, sector, project |
| `Solution`      | `S01…S23`                  | competencies                                   |
| `Competency`    | slug                       | —                                              |
| `LabExperiment` | `L01…`                     | competencies                                   |
| `Project`       | slug                       | related links                                  |
| `Sector`        | `forge`, `helix`, … `echo` | professional section                           |
| `RelatedLink`   | —                          | `EntityRef` (internal) or https URL (external) |
| `ContentBundle` | —                          | everything above, for one `Locale`             |

- IDs are **branded**: a `SolutionId` cannot be passed where a `CaseStudyId` is expected.
- Relations are stored once, on the owning side; reverse lookups are derived by the content
  pipeline. `EntityRef` is a semantic reference each app resolves to its own route.
- Every publishable entity carries `publication: { status, demo }`:
  `verified-private | approved-public | illustrative | planned | implemented-unverified` and
  `none | demo | synthetic`.
- Objects are **strict**: unknown fields (e.g. a private `sourceRef`) fail validation.
- Structural validation only. Referential integrity and release gating (`approved-public` only)
  belong to the content pipeline.

## Usage

```ts
import { CaseStudySchema, parseContent, type CaseStudy } from '@modules/content'

const study: CaseStudy = parseContent(CaseStudySchema, raw, 'ru/cases/g-02.yaml')
// throws ContentValidationError with every issue: `brief.problem: Text must not be empty`
```

Tests can use synthetic fixtures:

```ts
import { createCaseStudy } from '@modules/content/testing'

const study = createCaseStudy({ id: 'H-01', kind: 'independent' })
```
