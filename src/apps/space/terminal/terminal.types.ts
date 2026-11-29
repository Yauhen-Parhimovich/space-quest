import type { SectorId } from '@modules/content';

import type { EasterEggId, TerminalCommandType } from './terminal.enums.ts';

export type SimpleCommandType =
  | typeof TerminalCommandType.HELP
  | typeof TerminalCommandType.MAP
  | typeof TerminalCommandType.STATUS
  | typeof TerminalCommandType.SCAN
  | typeof TerminalCommandType.JOURNAL
  | typeof TerminalCommandType.SHIP;

/** Команды, у которых есть аргумент и, значит, подсказка по использованию. */
export type UsageCommandType =
  typeof TerminalCommandType.TRAVEL | typeof TerminalCommandType.INSPECT;

/**
 * Результат разбора строки. Парсер чистый: не знает про роутер, прогресс и тексты, а ввод
 * пользователя в результат не попадает (кроме проверенного аргумента `inspect`).
 */
export type TerminalCommand =
  | { type: SimpleCommandType }
  | { type: typeof TerminalCommandType.TRAVEL; sectorId: SectorId }
  /** `target` — slug или ID кейса, прошедший проверку формата; существование проверяет вызывающий. */
  | { type: typeof TerminalCommandType.INSPECT; target: string }
  | { type: typeof TerminalCommandType.EASTER_EGG; egg: EasterEggId }
  | { type: typeof TerminalCommandType.EMPTY }
  | { type: typeof TerminalCommandType.USAGE; command: UsageCommandType }
  | { type: typeof TerminalCommandType.UNKNOWN };
