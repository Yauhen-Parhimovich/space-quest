import { readFileSync, writeFileSync } from 'node:fs'
import process from 'node:process'

import { renderTokensCss } from '../src/shared/tokens/css.ts'

const target = new URL('../src/shared/tokens/tokens.css', import.meta.url)
const expected = renderTokensCss()

if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8') !== expected) {
    process.stderr.write('tokens: tokens.css is stale, run `npm run tokens:generate`\n')
    process.exitCode = 1
  }
} else {
  writeFileSync(target, expected)
  process.stdout.write(`tokens: wrote ${target.pathname}\n`)
}
