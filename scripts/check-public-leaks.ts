/**
 * Страж публикации: в готовой сборке обоих приложений нет следов внутренней базы знаний и
 * source maps. Запускать после `npm run build:deploy`.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import { checkScannable, findLeaks } from './public-leaks.utils.ts';

const publicDir = fileURLToPath(
  new URL('../src/apps/professional/.output/public/', import.meta.url),
);

if (
  !existsSync(join(publicDir, 'index.html')) ||
  !existsSync(join(publicDir, 'space/index.html'))
) {
  process.stderr.write('leaks: no build output, run `npm run build:deploy` first\n');
  process.exit(1);
}

const files = readdirSync(publicDir, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && checkScannable(entry.name))
  .map((entry) => join(entry.parentPath, entry.name));
const problems = files.flatMap((file) => {
  const name = file.slice(publicDir.length);

  if (name.endsWith('.map')) {
    return [`${name}: source map is published`];
  }

  return findLeaks(readFileSync(file, 'utf8')).map(
    ({ rule, excerpt }) => `${name}: ${rule} — ${excerpt}`,
  );
});

if (problems.length > 0) {
  process.stderr.write(`leaks: ${problems.length} found\n${problems.join('\n')}\n`);
  process.exit(1);
}

process.stdout.write(`✓ leaks: ${files.length} files are clean\n`);
