/**
 * Закрытые наборы значений Framework-agnostic UI в виде const-object enum (`erasableSyntaxOnly`
 * запрещает TypeScript `enum`). Каждый enum — и значение (`HostKind.VUE`), и union-тип.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Приложение-хост, которое монтирует и размонтирует виджет. */
export const HostKind = { VUE: 'vue', VANILLA: 'vanilla' } as const;
export type HostKind = ValueOf<typeof HostKind>;

/** Синтетические fixtures эксперимента. */
export const WidgetFixture = {
  CLEAN: 'clean',
  LEAK: 'leak',
  VANILLA_LEAK: 'vanilla-leak',
} as const;
export type WidgetFixture = ValueOf<typeof WidgetFixture>;
