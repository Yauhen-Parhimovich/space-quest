/**
 * Git flow guard.
 *
 * Usage:
 *   node scripts/check-branch.ts            validate the current branch name
 *   node scripts/check-branch.ts --protect  additionally forbid direct commits to protected branches
 *
 * In CI the branch is taken from the BRANCH_NAME env variable (pull request checkouts are detached).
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
  // Detached HEAD (rebase, bisect): nothing to validate.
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
