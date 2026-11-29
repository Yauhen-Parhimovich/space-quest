export const PROTECTED_BRANCHES: ReadonlySet<string> = new Set(['master', 'develop']);

export const BRANCH_TYPES = [
  'feature',
  'fix',
  'hotfix',
  'core',
  'refactor',
  'perf',
  'test',
  'docs',
  'ci',
];

/** `<type>/<необязательный TICKET-123->kebab-case-description` или `release/x.y.z` */
export const WORK_BRANCH_PATTERN = new RegExp(
  `^(${BRANCH_TYPES.join('|')})/([A-Z][A-Z0-9]+-\\d+-)?[a-z0-9]+(-[a-z0-9]+)*$`,
);
export const RELEASE_BRANCH_PATTERN = /^release\/\d+\.\d+\.\d+$/;
/** Ветки, создаваемые автоматикой (Dependabot) */
export const BOT_BRANCH_PATTERN = /^dependabot\//;
