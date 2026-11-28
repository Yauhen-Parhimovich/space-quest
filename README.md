# Dev Quest 2.0

Personal engineering portfolio delivered as two independent applications sharing a single public content source:

- **Professional Portfolio** — fast, indexable portfolio for recruiters and engineering leads.
- **Dev Quest Universe** — optional sci‑fi exploration layer with interactive engineering missions.

## Repository structure

| Path         | Purpose                                                                     |
| ------------ | --------------------------------------------------------------------------- |
| `apps/`      | Host applications: `professional` (Nuxt, SSG) and `universe` (Vite SPA)     |
| `contracts/` | Extension points: types and conformance tests only, no runtime dependencies |
| `packages/`  | Shared platform: core, content, design tokens, UI kit                       |
| `modules/`   | Replaceable modules grouped by contract: renderers, labs, terminal, audio   |
| `tools/`     | Module generator and development harness                                    |

Import boundaries between these layers are enforced by the linter.

## Getting started

```bash
nvm use
npm ci
npm run check
```

Development workflow, branching model and code standards: [CONTRIBUTING.md](CONTRIBUTING.md).
