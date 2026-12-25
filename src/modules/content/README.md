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
| `Competency`    | slug                       | area (`CompetencyAreaId`), depth               |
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
- Closed value sets (`Locale`, `SectorId`, `PublicationStatus`, `CompetencyDepth`, …) are
  const-object enums in `model/content.enums.ts`: `CompetencyDepth.CORE` is a value, `CompetencyDepth` a type.

## Structure

Each folder exposes its API only through its `index.ts`; folders import each other by folder
(`from '../model'`, never `'../model/index.ts'`), and the module root `index.ts` re-exports them.

| Folder        | Contents                                                               |
| ------------- | ---------------------------------------------------------------------- |
| `model/`      | enums, primitives, IDs, entities, links, publication, `ContentBundle`  |
| `validation/` | `parseContent`, `ContentValidationError`                               |
| `pipeline/`   | `localize`, `checkIntegrity`, `checkPublication`, `buildContentBundle` |
| `loader/`     | `loadContentBundle` over `generated/`                                  |
| `selectors/`  | `getPublishedLabs` — what the apps may show (no `planned` experiments) |
| `testing/`    | synthetic fixtures (`@modules/content/testing`)                        |
| `data/`       | authored YAML source                                                   |
| `generated/`  | built bundles, committed                                               |

## Pipeline

```
data/*.yaml ──localize──▶ ContentBundleSchema ──▶ checkIntegrity ──▶ checkPublication ──▶ generated/<locale>.json
```

- **Source** — `data/`: `profile.yaml`, one list file per collection, one file per case in
  `data/cases/`. Localized fields are written as `{ ru, en }` (or lists per locale); IDs,
  relations and statuses are shared, so locales cannot drift apart. A missing translation fails.
- **Integrity** — unique IDs and slugs, every relation and `EntityRef` resolves, all sectors
  described. Issues name the entity: `caseStudies[G-01].solutionIds.0`.
- **Publication gate** — `verified-private` never reaches the source (any mode). `TODO(content)`
  marks facts still pending in the knowledge base: allowed in dev (the UI shows a badge, see
  `hasContentTodo`), rejected in release. `planned`, `illustrative` and `implemented-unverified`
  are public statuses rendered with their badge.
- **Output** — `generated/{ru,en}.json`, committed and loaded with `loadContentBundle(locale)`
  (one chunk per locale, branded types restored by parsing).

| Command                    | What it does                                            |
| -------------------------- | ------------------------------------------------------- |
| `npm run content:generate` | build and write the bundles                             |
| `npm run content:check`    | fail if the bundles are stale (part of `npm run check`) |
| `npm run content:release`  | `--check` plus the release gate (CI on `master` PRs)    |

Facts come only from the knowledge base and its publication policy (KB I.1).

## Usage

```ts
import { CaseStudySchema, parseContent } from '@modules/content';
import type { CaseStudy } from '@modules/content';

const study: CaseStudy = parseContent(CaseStudySchema, raw, 'cases/G-02.yaml');
// throws ContentValidationError with every issue: `brief.problem: Text must not be empty`
```

Apps read the generated bundle:

```ts
import { loadContentBundle, Locale } from '@modules/content';

const content = await loadContentBundle(Locale.RU);
```

Tests can use synthetic fixtures:

```ts
import { createCaseStudy } from '@modules/content/testing';

const study = createCaseStudy({ id: 'H-01', kind: 'independent' });
```
