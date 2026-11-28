import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import process from 'node:process'

import { parse } from 'yaml'

import { BuildMode, Locale } from '../src/modules/content/model'
import { buildContentBundle } from '../src/modules/content/pipeline'
import { ContentValidationError } from '../src/modules/content/validation'

/**
 * Authored YAML (`src/modules/content/data`, localized fields as `{ ru, en }`) →
 * validated public bundles (`src/modules/content/generated/<locale>.json`).
 *   --check    fail if the generated bundles are stale instead of writing them
 *   --release  also apply the release gate (no `TODO(content)`)
 */

const dataDir = new URL('../src/modules/content/data/', import.meta.url)
const outDir = new URL('../src/modules/content/generated/', import.meta.url)

const readYaml = (url: URL): unknown => {
  const value: unknown = parse(readFileSync(url, 'utf8'), { prettyErrors: true, uniqueKeys: true })
  return value
}
const readFile = (name: string): unknown => readYaml(new URL(name, dataDir))
const readDirectory = (name: string): unknown[] => {
  const dir = new URL(`${name}/`, dataDir)
  return readdirSync(dir)
    .filter((file) => file.endsWith('.yaml'))
    .toSorted()
    .map((file) => readYaml(new URL(file, dir)))
}

const source = {
  profile: readFile('profile.yaml'),
  experiences: readFile('experiences.yaml'),
  caseStudies: readDirectory('cases'),
  solutions: readFile('solutions.yaml'),
  competencyAreas: readFile('competency-areas.yaml'),
  competencies: readFile('competencies.yaml'),
  labs: readFile('labs.yaml'),
  projects: readFile('projects.yaml'),
  sectors: readFile('sectors.yaml'),
}

const check = process.argv.includes('--check')
const mode = process.argv.includes('--release') ? BuildMode.Release : BuildMode.Dev

for (const locale of Object.values(Locale)) {
  const target = new URL(`${locale}.json`, outDir)
  try {
    const expected = `${JSON.stringify(buildContentBundle(source, locale, mode), null, 2)}\n`
    if (!check) {
      mkdirSync(outDir, { recursive: true })
      writeFileSync(target, expected)
      process.stdout.write(`content: wrote ${target.pathname}\n`)
    } else if (!existsSync(target) || readFileSync(target, 'utf8') !== expected) {
      process.stderr.write(`content: ${locale}.json is stale, run \`npm run content:generate\`\n`)
      process.exitCode = 1
    }
  } catch (error) {
    if (!(error instanceof ContentValidationError)) {
      throw error
    }
    process.stderr.write(`${error.message}\n`)
    process.exitCode = 1
  }
}
