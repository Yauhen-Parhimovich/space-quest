import { SectorId } from '@modules/content';

import { EasterEggId, TerminalCommandType } from './terminal.enums.ts';
import type { SimpleCommandType } from './terminal.types.ts';

/** Предел длины строки: всё длиннее считается неизвестной командой, не разбирается дальше. */
export const MAX_INPUT_LENGTH = 100;

/** Допустимый вид аргумента `inspect`: slug или ID кейса в нижнем регистре. */
export const INSPECT_TARGET_PATTERN = /^[a-z0-9][a-z0-9-]{0,39}$/u;

/** Команды без аргументов: слово → вид команды. Белый список, ничего не вычисляется из ввода. */
export const SIMPLE_COMMANDS: Readonly<Record<string, SimpleCommandType>> = {
  help: TerminalCommandType.HELP,
  map: TerminalCommandType.MAP,
  status: TerminalCommandType.STATUS,
  scan: TerminalCommandType.SCAN,
  journal: TerminalCommandType.JOURNAL,
  ship: TerminalCommandType.SHIP,
};

/** Пасхалки: слово → пасхалка. */
export const EASTER_EGGS: Readonly<Record<string, EasterEggId>> = {
  coffee: EasterEggId.COFFEE,
  '42': EasterEggId.ANSWER,
};

/** Системы, куда можно лететь командой: ECHO — скрытый сектор, его в терминале нет. */
export const TRAVEL_SECTORS: readonly SectorId[] = [
  SectorId.FORGE,
  SectorId.HELIX,
  SectorId.CHRONOS,
  SectorId.ASTERION,
  SectorId.NEXUS,
  SectorId.RELAY,
];
