import { RuleConfigSeverity } from '@commitlint/types';
import type { UserConfig } from '@commitlint/types';

const { Disabled, Error } = RuleConfigSeverity;

const config: UserConfig = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // `core` заменяет стандартный тип `chore` для тулинга, конфигурации и каркаса проекта.
    'type-enum': [
      Error,
      'always',
      ['build', 'ci', 'core', 'docs', 'feat', 'fix', 'perf', 'refactor', 'revert', 'style', 'test'],
    ],
    'scope-enum': [
      Error,
      'always',
      [
        'professional',
        'space',
        'content',
        'contracts',
        'tokens',
        'renderer',
        'lab',
        'ui',
        'deps',
        // Dependabot пишет обновления dev-зависимостей со scope `deps-dev` — переименовать его нельзя.
        'deps-dev',
        'ci',
        'tooling',
        'release',
      ],
    ],
    'subject-case': [Error, 'always', 'lower-case'],
    'header-max-length': [Error, 'always', 100],
    'body-max-line-length': [Error, 'always', 100],
    'trailer-exists': [Disabled],
  },
};

export default config;
