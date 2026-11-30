import { describe, expect, it } from 'vitest';

import { ARCH_NODES } from './architecture.constants.ts';
import { ArchStatus } from './architecture.enums.ts';
import type { ArchNodeId } from './architecture.enums.ts';
import type { ArchNode } from './architecture.types.ts';

/**
 * Схема не должна расходиться с кодом: связи узлов сверяются с импортами алиасов в `src/`.
 * Исходники читаются как текст через Vite, без Node API.
 */
const sources = import.meta.glob(
  [
    '../../../**/*.{ts,vue}',
    '!**/node_modules/**',
    '!**/.nuxt/**',
    '!**/.output/**',
    '!**/*.test.ts',
    '!**/*.stories.ts',
  ],
  { query: '?raw', import: 'default', eager: true },
);

/** Папка этого теста от корня репозитория: ключи glob заданы относительно неё. */
const testFolder = ['src', 'apps', 'space', 'architecture'];

/** Статический `from '…'` и динамический `import('…')`; строки-данные с алиасами не в счёт. */
const aliasImport = /(?:from|import\()\s*'(@(?:modules|shared)\/[a-z-]+)['/]/g;

/** Ключ glob → путь от корня репозитория (`URL` в happy-dom резолвит иначе, поэтому вручную). */
function toRepoPath(key: string): string {
  const segments = [...testFolder];
  for (const part of key.split('/')) {
    if (part === '..') {
      segments.pop();
    } else if (part !== '.') {
      segments.push(part);
    }
  }
  return segments.join('/');
}

const files = Object.entries(sources).map(([key, text]) => ({
  path: toRepoPath(key),
  text: typeof text === 'string' ? text : '',
}));

function checkInside(path: string, folder: string): boolean {
  return path.startsWith(`${folder}/`);
}

/** Узел файла — по самой длинной подходящей папке (прогресс лежит внутри Space). */
function findOwner(path: string): ArchNode | undefined {
  let owner: ArchNode | undefined;
  let length = 0;
  for (const node of ARCH_NODES) {
    for (const folder of node.paths) {
      if (checkInside(path, folder) && folder.length > length) {
        owner = node;
        length = folder.length;
      }
    }
  }
  return owner;
}

function findByAlias(alias: string): ArchNode | undefined {
  return ARCH_NODES.find((node) => node.aliases.includes(alias));
}

/** Фактические зависимости: импорты алиасов плюс вложенные узлы. */
function getActualDependencies(node: ArchNode): Set<ArchNodeId> {
  const found = new Set<ArchNodeId>();
  for (const file of files) {
    if (findOwner(file.path)?.id !== node.id) {
      continue;
    }
    for (const [, alias = ''] of file.text.matchAll(aliasImport)) {
      const target = findByAlias(alias);
      if (target && target.id !== node.id) {
        found.add(target.id);
      }
    }
  }
  for (const other of ARCH_NODES) {
    const nested = other.paths.some((path) => node.paths.some((root) => checkInside(path, root)));
    if (other.id !== node.id && nested) {
      found.add(other.id);
    }
  }
  return found;
}

describe('architecture graph matches the code', () => {
  it('reads the sources', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it('assigns every app and module file to a node', () => {
    const orphans = files
      .filter((file) => /^src\/(apps|modules|shared)\//.test(file.path))
      .filter((file) => findOwner(file.path) === undefined)
      .map((file) => file.path);
    expect(orphans).toEqual([]);
  });

  for (const node of ARCH_NODES.filter((item) => item.status === ArchStatus.LIVE)) {
    it(`${node.id}: declared links equal imports`, () => {
      expect(getActualDependencies(node)).toEqual(new Set(node.dependsOn));
    });
  }

  for (const node of ARCH_NODES.filter((item) => item.status === ArchStatus.PLANNED)) {
    it(`${node.id}: planned node has no code yet`, () => {
      expect(files.filter((file) => findOwner(file.path)?.id === node.id)).toEqual([]);
    });
  }
});
