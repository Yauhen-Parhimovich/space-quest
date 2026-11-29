const russianPlurals = new Intl.PluralRules('ru');

/** Индекс выбора для русских сообщений `none | one | few | many`. */
function getRussianPluralIndex(choice: number): number {
  if (choice === 0) {
    return 0;
  }
  const category = russianPlurals.select(choice);
  if (category === 'one') {
    return 1;
  }
  return category === 'few' ? 2 : 3;
}

export default defineI18nConfig(() => ({
  pluralRules: { ru: getRussianPluralIndex },
}));
