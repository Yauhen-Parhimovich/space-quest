import { writeFileSync } from 'node:fs'

import { renderTokensCss } from '../src/css.ts'

const target = new URL('../src/tokens.css', import.meta.url)

writeFileSync(target, renderTokensCss())
process.stdout.write(`design-tokens: wrote ${target.pathname}\n`)
