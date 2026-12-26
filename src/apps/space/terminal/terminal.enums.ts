/** Закрытые наборы значений терминала (const-object enum, см. `../model/space.enums.ts`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Виды результата разбора строки терминала. */
export const TerminalCommandType = {
  HELP: 'help',
  MAP: 'map',
  TRAVEL: 'travel',
  STATUS: 'status',
  SCAN: 'scan',
  JOURNAL: 'journal',
  INSPECT: 'inspect',
  SHIP: 'ship',
  /** Скрытая команда сюжета ECHO (GDD §6): нет в справке, кнопках и дополнении. */
  LISTEN: 'listen',
  EASTER_EGG: 'easter-egg',
  /** Пустая строка: ничего не делаем и не пишем в историю. */
  EMPTY: 'empty',
  /** Команда из белого списка с неверным аргументом: показать подсказку по использованию. */
  USAGE: 'usage',
  UNKNOWN: 'unknown',
} as const;
export type TerminalCommandType = ValueOf<typeof TerminalCommandType>;

/** Пасхалки терминала: небольшие, без квеста. */
export const EasterEggId = {
  COFFEE: 'coffee',
  ANSWER: '42',
} as const;
export type EasterEggId = ValueOf<typeof EasterEggId>;

/** Вид строки журнала терминала: эхо ввода, обычный ответ или ответ-ошибка (оранжевым). */
export const TerminalLineKind = {
  INPUT: 'input',
  OUTPUT: 'output',
  ERROR: 'error',
} as const;
export type TerminalLineKind = ValueOf<typeof TerminalLineKind>;
