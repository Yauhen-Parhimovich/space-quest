import { describe, expect, it } from 'vitest';

import { Locale } from '../model';
import { localize } from './localize.utils.ts';

describe('localize', () => {
  const source = {
    id: 'G-01',
    title: { ru: 'Заголовок', en: 'Title' },
    tags: ['a', 'b'],
    items: [{ label: { ru: 'Один', en: 'One' } }],
    list: { ru: ['раз', 'два'], en: ['one'] },
  };

  it('picks the requested locale and keeps shared values', () => {
    expect(localize(source, Locale.EN)).toEqual({
      value: {
        id: 'G-01',
        title: 'Title',
        tags: ['a', 'b'],
        items: [{ label: 'One' }],
        list: ['one'],
      },
      issues: [],
    });
    expect(localize(source, Locale.RU).value).toMatchObject({
      title: 'Заголовок',
      list: ['раз', 'два'],
    });
  });

  it('reports a missing translation', () => {
    expect(localize({ items: [{ title: { ru: 'Только ru' } }] }, Locale.RU).issues).toEqual([
      { path: 'items.0.title', message: 'Localized value must define exactly: ru, en' },
    ]);
  });

  it('reports locale keys mixed with other keys', () => {
    const { issues } = localize({ title: { ru: 'a', en: 'b', de: 'c' } }, Locale.RU);
    expect(issues.map(({ path }) => path)).toEqual(['title']);
  });
});
