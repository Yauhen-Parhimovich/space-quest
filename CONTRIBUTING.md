# Contributing

## Requirements

- Node.js `22.23.2` (see `.nvmrc`), npm `>=10.9`
- `npm ci` installs dependencies and git hooks (Husky)

## Branching model

| Branch                           | Purpose                                       | Created from | Merged into          |
| -------------------------------- | --------------------------------------------- | ------------ | -------------------- |
| `master`                         | Production releases only, every commit tagged | —            | —                    |
| `develop`                        | Integration branch                            | `master`     | `master` via release |
| `feature/<desc>`                 | New functionality                             | `develop`    | `develop`            |
| `fix/<desc>`                     | Bug fix                                       | `develop`    | `develop`            |
| `refactor/<desc>`                | Behaviour-preserving changes                  | `develop`    | `develop`            |
| `core/<desc>`                    | Project core: tooling, scaffolding, config    | `develop`    | `develop`            |
| `perf/`, `test/`, `docs/`, `ci/` | As named                                      | `develop`    | `develop`            |
| `release/<x.y.z>`                | Release stabilisation                         | `develop`    | `master` + `develop` |
| `hotfix/<desc>`                  | Urgent production fix                         | `master`     | `master` + `develop` |

- Description is kebab-case, optionally prefixed with a ticket: `feature/DQ-12-case-study-page`.
- Direct commits to `master` and `develop` are rejected by the pre-commit hook.
- One branch — one logical change. Merge via merge request; work branches are deleted after merge.

## Commits

[Conventional Commits](https://www.conventionalcommits.org), validated by commitlint:

```
<type>(<scope>): <lower-case subject>
```

Types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `style`, `build`, `ci`, `core`, `revert`.
`core` is used instead of the conventional `chore` (tooling, configuration, scaffolding, dependencies).
Scopes: `professional`, `space`, `content`, `contracts`, `tokens`, `renderer`, `lab`, `ui`, `deps`, `deps-dev` (Dependabot, dev dependencies), `ci`, `tooling`, `release`.

## Changelog

`CHANGELOG.md` follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and is written in
Russian.

- Every pull request into `develop` that changes what a visitor sees or how the project is built
  adds a line to `## [Unreleased]` under `Added`, `Changed`, `Removed` or `Fixed`. Pure refactors
  and test-only changes may skip it or join an existing line.
- Describe the result for a visitor, not the code: no file names or internal step numbers.
- A `release/<x.y.z>` branch renames `[Unreleased]` to `[x.y.z] — <date>`, adds a one-line summary
  and bumps `version` in `package.json`; other branches never change the version.

## Code standards

### TypeScript

- Strictest compiler settings (`tsconfig.base.json`): `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `erasableSyntaxOnly` (no `enum`/`namespace` — use `as const` objects and union types), etc.
- **No `any`** — explicit, implicit or via `as any`. Use `unknown` and narrow with type guards or schema validation.
- No unsafe type assertions, no non-null assertions (`!`). `as const` and `satisfies` are preferred.
- `// @ts-expect-error` only with a description; `@ts-ignore` / `@ts-nocheck` are forbidden.
- Type-only imports use `import type`.
- Exported functions declare explicit return types.
- Named exports only; default exports are allowed solely where a framework requires them
  (Vue SFCs, Nuxt pages/layouts/plugins, config files).

### Vue

- `<script setup lang="ts">` only; block order `template → script → style`.
- Type-based `defineProps` / `defineEmits` / `defineSlots`, typed refs. The types live in a sibling
  `Name.types.ts` (`NameProps`, `NameEmits`, `NameSlots`), never as literals in the macro; for
  `pages/` and `layouts/` (scanned by Nuxt) they go to `model/*.types.ts`.
- Components in templates are kebab-case (`<app-card>`, `<nuxt-link>`); event names are kebab-case
  everywhere (`defineEmits<{ 'value-change': [] }>()`, `emit('value-change')`, `@value-change`).
- `v-html` is forbidden (content safety). No inline static styles.
- No logic in templates: bind props, state and computed values, static `t('key')` and script functions
  called with loop variables. Comparisons, ternaries, logical operators, template literals, assignments
  and `emit()` move to a computed, a getter (`getX`, `checkX`) or a `handleX` handler.
- No `t()` in templates: strings go to a `labels` computed (`{{ labels.title }}`), repeated page blocks
  to prop objects bound whole (`<home-section v-bind="sections.featured">`).

### Styles

- Design tokens via CSS custom properties; named colors, `!important` and ID selectors are forbidden.
- Component styles live next to the component in a same-named file (`AppButton.vue` → `AppButton.css`)
  and are attached as a self-closing `<style scoped src="./AppButton.css" />`; no inline CSS in SFCs, no
  unscoped component styles. `:slotted()` does not work with `src` styles — style slot content with
  `.parent :deep(.child)`.
- Class names follow kebab-case BEM: `block__element--modifier`. Properties are ordered (recess order).
- Global styles (reset, base, typography scale `.dq-*`, focus ring) live in `src/shared/ui/styles`;
  apps and Storybook load them once via `@shared/ui/styles/global.css`.

### CI

To save Actions minutes, CI runs by target:

- pull request into `develop` — one light `Checks` job: branch name, commit messages, format, lint,
  generated files, typecheck, knip, unit tests, plus a cheap build and bundle size budget;
- pull request into `master` (`release/*`, `hotfix/*`) — everything above plus build, bundle size,
  e2e, Lighthouse and both visual suites;
- the `full-ci` label on a pull request into `develop` — the same full set; adding the label re-runs
  CI, other labels start an empty run;
- manual run on any branch — the full set: `gh workflow run ci.yml --ref <branch>`; use it (or the
  Docker scripts below) when a change touches UI or screens;
- pushes do not run CI: the code was checked in its pull request, Vercel deploys on its own.

### Visual tests

Every Storybook story is screenshot on desktop and mobile viewports (`e2e/storybook`). Baselines are
committed for Linux only, rendered in the official Playwright image:

- `npm run build:storybook && npm run test:visual:docker` — compare against committed baselines;
- add `-- --update-snapshots` to the Playwright command (or download the `visual-report` artifact
  of a failed CI run) to refresh them, then review the diff before committing.

Key screens of both built apps (`e2e/screens`, desktop and mobile) follow the same rules:
`npm run test:screens:docker` builds and compares, the CI artifact is `screens-report`. Space is shot
in 2D (WebGL is off: GPU output is not pixel-stable); text that depends on the build date (years of
experience, durations, copyright year) is replaced with a constant before the shot.

Local macOS/Windows baselines (`npm run test:visual:update`, `npm run test:screens:update`) are
git-ignored and only for quick checks.

## Tooling

| Command                | What it does                                                     |
| ---------------------- | ---------------------------------------------------------------- |
| `npm run lint`         | oxlint (type-aware) → ESLint (Vue templates, naming) → Stylelint |
| `npm run lint:fix`     | Autofix for all linters                                          |
| `npm run format`       | Prettier                                                         |
| `npm run typecheck`    | `tsc` (scripts, configs) + `vue-tsc` (src) + `nuxt typecheck`    |
| `npm run test`         | Vitest unit and component tests                                  |
| `npm run test:e2e`     | Playwright end-to-end tests (run `npm run build` first)          |
| `npm run build`        | Build both apps (`build:professional`, `build:space`)            |
| `npm run size:check`   | Gzip budget of the Professional build (after `build`)            |
| `npm run leaks:check`  | No internal data in the build (after `npm run build:deploy`)     |
| `npm run lighthouse`   | Lighthouse CI, mobile; thresholds in `lighthouserc.json`         |
| `npm run og:generate`  | Re-render the share cards `public/og/<locale>.png` from content  |
| `npm run storybook`    | Storybook dev server (http://localhost:6006)                     |
| `npm run test:visual`  | Storybook visual tests (run `npm run build:storybook` first)     |
| `npm run test:screens` | Visual tests of key app screens (run `npm run build` first)      |
| `npm run dev:*`        | Dev server for `professional` or `space`                         |
| `npm run tokens:*`     | Regenerate (`generate`) or verify (`check`) `tokens.css`         |
| `npm run knip`         | Unused files, exports and dependencies                           |
| `npm run check`        | Static checks and unit tests — must pass before a merge request  |

Linting is split deliberately: **oxlint** owns script/TS rules (including type-aware ones via tsgolint),
**ESLint** runs `eslint-plugin-vue` for templates and `naming-convention` for TS, overlapping rules disabled,
**Prettier** owns formatting.

Formatting is mandatory: the `pre-commit` hook rewrites staged files and CI runs `format:check`.

**Code style**

- Prettier: semicolons, single quotes, trailing commas, print width 100.
- Imports in three groups separated by a blank line — packages (incl. Node built-ins), aliases
  (`@shared/*`, `@modules/*`), relative — with value imports first and `import type` lines below
  inside each group. Sorted by `@ianvs/prettier-plugin-sort-imports`; oxlint requires top-level
  `import type` and a blank line after imports.
- No relative paths above the parent directory — use an alias. Import a folder, never its index
  (`from '../model'`). Scripts that load `src/` code run through `tsx`.
- A module is split into folders by responsibility, each exposing its API via `index.ts`. File
  names are camelCase with a purpose suffix: `*.schema.ts`, `*.utils.ts`, `*.enums.ts`,
  `*.constants.ts`, `*.types.ts`.
- `type` instead of `interface`; types PascalCase without an `I` prefix; generics `T`, `S, T`.
- Enums are const objects with UPPER_SNAKE keys (`CompetencyDepth.CORE`); UPPER_SNAKE module
  constants only in `*.constants.ts` (ESLint `naming-convention`).
- Function declarations by default, arrow functions for callbacks (oxlint `func-style`); function
  names are verbs (`getX`, `loadX`, `handleX`).
- Vue SFC block order: `<template>`, `<script setup>`, `<style>`; multi-word component names.

### Git hooks

- `pre-commit` — branch guard + lint-staged (oxlint, ESLint, Stylelint, Prettier on staged files)
- `commit-msg` — commitlint
- `pre-push` — branch name validation, typecheck, full lint

## Merge request checklist

- [ ] Branch is up to date with `develop`
- [ ] `npm run check` passes; tests added or updated
- [ ] `CHANGELOG.md` → `[Unreleased]` updated (or not needed)
- [ ] No unapproved private or commercial data in public content
- [ ] Screenshots attached for UI changes
