# Dev Quest 2.0

Personal engineering portfolio delivered as two independent applications sharing a single public content source:

- **Professional Portfolio** — fast, indexable portfolio for recruiters and engineering leads.
- **Dev Quest Universe** — optional sci‑fi exploration layer with interactive engineering missions.

## Repository structure

One npm package, one `src/`, layered by responsibility:

```
src/
  apps/
    professional/   Nuxt 4 (SSG): pages, layouts, app-level composition
    universe/       Vite SPA: entry, router, app-level composition
  modules/          features (content, lab, renderer, terminal, …), each with a public index.ts
  shared/           framework-level building blocks: design tokens, UI kit, utilities
e2e/                Playwright tests per app
scripts/            repository scripts (token generation, branch checks)
```

Imports use the `@shared/*` and `@modules/*` aliases. The linter enforces the boundaries:

- `shared` never imports `modules` or `apps`; `modules` never import `apps`.
- Modules are imported only through their public entry (`@modules/<name>`), never by deep path;
  test fixtures live in an optional `@modules/<name>/testing` entry.
- The apps never import each other; Professional never loads Three.js or `@modules/renderer-three`.

## Getting started

```bash
nvm use
npm ci
npm run check

npm run dev:professional   # http://localhost:3000
npm run dev:universe       # http://localhost:5173
```

Professional build environment (set at deploy time):

| Variable                   | Default                 | Purpose                                        |
| -------------------------- | ----------------------- | ---------------------------------------------- |
| `NUXT_SITE_URL`            | `http://localhost:3000` | Public origin for canonical, hreflang, sitemap |
| `NUXT_PUBLIC_UNIVERSE_URL` | `/universe/`            | Entry point of the Universe app                |

Development workflow, branching model and code standards: [CONTRIBUTING.md](CONTRIBUTING.md).
