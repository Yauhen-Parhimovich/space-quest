import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { checkScannable, findLeaks } from './public-leaks.utils.ts';

function getRules(text: string): string[] {
  return findLeaks(text).map((leak) => leak.rule);
}

describe('findLeaks', () => {
  it.each([
    ['source-reference', 'Подтверждение: AUD:Z.9'],
    ['source-reference', 'INT: интервью'],
    ['source-reference', 'см. EV-99'],
    ['source-reference', 'CAREER_TECHNICAL_AUDIT.md'],
    ['confidence-label', 'Строгие типы [A].'],
    ['confidence-label', 'Конфигураторы [A/~]'],
    ['confidence-label', 'Новая песочница [P]'],
    ['editorial-field', '{"approvalStatus":"x"}'],
    ['editorial-field', '{confidence:`high`}'],
    ['private-record', '{status:`verified-private`,demo:`none`}'],
    ['private-record', '["G-01","verified-private","none"]'],
    ['internal-metric', 'решения в 999 репозиториях'],
    ['internal-metric', '999 локальных репозиториев'],
    ['internal-metric', '998–999 приложений'],
    ['internal-metric', '999+ applications'],
    ['internal-metric', '999 approve-событий'],
    ['internal-metric', '999 тыс. строк'],
    ['source-map', '//# sourceMappingURL=index.js.map'],
  ])('finds %s in "%s"', (rule, text) => {
    expect(getRules(text)).toContain(rule);
  });

  it.each([
    'return x[A]+y[I]',
    'const t=[A,I];',
    'PRINT:1',
    '{VERIFIED_PRIVATE:`verified-private`,APPROVED_PUBLIC:`approved-public`}',
    '{"status":{"verified-private":"Закрыто"}}',
    'Несколько приложений и модулей',
    'PREV-1',
  ])('ignores "%s"', (text) => {
    expect(findLeaks(text)).toEqual([]);
  });

  it('shows the text around a leak', () => {
    expect(findLeaks('до\nAUD:Z после')).toEqual([
      { rule: 'source-reference', excerpt: 'до AUD:Z после' },
    ]);
  });
});

describe('checkScannable', () => {
  it('skips binary files and the CV', () => {
    expect(['a.webp', 'cv/a.PDF'].filter(checkScannable)).toEqual([]);
  });

  it('scans text files, including unknown types', () => {
    const files = ['a.js', 'a.json', 'a.html', 'a.map', 'a.unknown'];

    expect(files.filter(checkScannable)).toEqual(files);
  });
});

describe('generated content', () => {
  it.each(['ru', 'en'])('has no leaks in %s.json', (locale) => {
    const file = new URL(`../src/modules/content/generated/${locale}.json`, import.meta.url);

    expect(findLeaks(readFileSync(file, 'utf8'))).toEqual([]);
  });
});
