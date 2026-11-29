import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { parse } from 'yaml';

import { buildContentBundle, BuildMode, ContentValidationError, Locale } from '@modules/content';

/**
 * Авторский YAML (`src/modules/content/data`, локализованные поля как `{ ru, en }`) →
 * проверенные публичные бандлы (`src/modules/content/generated/<locale>.json`).
 *   --check    упасть, если сгенерированные бандлы устарели, вместо записи
 *   --release  дополнительно применить релизный гейт (без `TODO(content)`)
 */

const dataDir = new URL('../src/modules/content/data/', import.meta.url);
const outDir = new URL('../src/modules/content/generated/', import.meta.url);

function readYaml(url: URL): unknown {
  const value: unknown = parse(readFileSync(url, 'utf8'), { prettyErrors: true, uniqueKeys: true });
  return value;
}

function readFile(name: string): unknown {
  return readYaml(new URL(name, dataDir));
}

function readDirectory(name: string): unknown[] {
  const dir = new URL(`${name}/`, dataDir);
  return readdirSync(dir)
    .filter((file) => file.endsWith('.yaml'))
    .toSorted()
    .map((file) => readYaml(new URL(file, dir)));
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
};

const check = process.argv.includes('--check');
const mode = process.argv.includes('--release') ? BuildMode.RELEASE : BuildMode.DEV;

for (const locale of Object.values(Locale)) {
  const target = new URL(`${locale}.json`, outDir);
  try {
    const expected = `${JSON.stringify(buildContentBundle(source, locale, mode), null, 2)}\n`;
    if (!check) {
      mkdirSync(outDir, { recursive: true });
      writeFileSync(target, expected);
      process.stdout.write(`content: wrote ${target.pathname}\n`);
    } else if (!existsSync(target) || readFileSync(target, 'utf8') !== expected) {
      process.stderr.write(`content: ${locale}.json is stale, run \`npm run content:generate\`\n`);
      process.exitCode = 1;
    }
  } catch (error) {
    if (!(error instanceof ContentValidationError)) {
      throw error;
    }
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
