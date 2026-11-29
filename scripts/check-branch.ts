/**
 * Страж git flow.
 *
 * Использование:
 *   node scripts/check-branch.ts            проверить имя текущей ветки
 *   node scripts/check-branch.ts --protect  ещё и запретить прямые коммиты в защищённые ветки
 *
 * В CI ветка берётся из переменной окружения BRANCH_NAME (checkout pull request'ов — detached).
 */
import { execFileSync } from 'node:child_process';
import process from 'node:process';

import {
  BOT_BRANCH_PATTERN,
  BRANCH_TYPES,
  PROTECTED_BRANCHES,
  RELEASE_BRANCH_PATTERN,
  WORK_BRANCH_PATTERN,
} from './branch.constants.ts';

function getCurrentBranch(): string {
  const fromEnv = process.env['BRANCH_NAME'];
  if (fromEnv !== undefined && fromEnv !== '') {
    return fromEnv;
  }
  return execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim();
}

function fail(message: string): never {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

const branch = getCurrentBranch();
const shouldProtect = process.argv.includes('--protect');

if (branch === 'HEAD') {
  // Detached HEAD (rebase, bisect): проверять нечего.
  process.exit(0);
}

if (PROTECTED_BRANCHES.has(branch)) {
  if (shouldProtect) {
    fail(
      `Direct commits to "${branch}" are not allowed.\n` +
        `  Create a work branch from develop: git switch -c feature/<description> develop`,
    );
  }
  process.exit(0);
}

const isValidBranch = [WORK_BRANCH_PATTERN, RELEASE_BRANCH_PATTERN, BOT_BRANCH_PATTERN].some(
  (pattern) => pattern.test(branch),
);

if (!isValidBranch) {
  fail(
    `Invalid branch name "${branch}".\n` +
      `  Expected: <type>/<kebab-case-description> or release/<x.y.z>\n` +
      `  Types: ${BRANCH_TYPES.join(', ')}\n` +
      `  Examples: feature/case-study-page, fix/DQ-42-terminal-parser, release/0.1.0`,
  );
}
