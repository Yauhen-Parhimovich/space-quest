import { SectorId } from '@modules/content';

import { EasterEggId, TerminalCommandType } from './terminal.enums.ts';
import type { CommandName, SimpleCommandType } from './terminal.types.ts';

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

/** Порядок команд в справке. */
export const HELP_ORDER: readonly CommandName[] = [
  TerminalCommandType.HELP,
  TerminalCommandType.MAP,
  TerminalCommandType.TRAVEL,
  TerminalCommandType.STATUS,
  TerminalCommandType.SCAN,
  TerminalCommandType.JOURNAL,
  TerminalCommandType.INSPECT,
  TerminalCommandType.SHIP,
];

/** Команды, которые доступны кнопками (у `travel` и `inspect` кнопки — карточки на карте). */
export const BUTTON_COMMANDS: readonly SimpleCommandType[] = [
  TerminalCommandType.HELP,
  TerminalCommandType.MAP,
  TerminalCommandType.STATUS,
  TerminalCommandType.SCAN,
  TerminalCommandType.JOURNAL,
  TerminalCommandType.SHIP,
];

/** Слова, которые дополняются по Tab; пасхалки намеренно не в списке. */
export const COMPLETABLE_WORDS: readonly string[] = [
  ...Object.keys(SIMPLE_COMMANDS),
  'travel',
  'inspect',
];

/** Длина истории команд и журнала вывода: старое вытесняется. */
export const MAX_HISTORY = 50;
export const MAX_LOG_ENTRIES = 100;
