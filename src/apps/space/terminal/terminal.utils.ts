import type { SectorId } from '@modules/content';

import {
  EASTER_EGGS,
  INSPECT_TARGET_PATTERN,
  MAX_INPUT_LENGTH,
  SIMPLE_COMMANDS,
  TRAVEL_SECTORS,
} from './terminal.constants.ts';
import { TerminalCommandType } from './terminal.enums.ts';
import type { TerminalCommand } from './terminal.types.ts';

const unknownCommand: TerminalCommand = { type: TerminalCommandType.UNKNOWN };

function normalizeInput(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/gu, ' ');
}

function findTravelSector(word: string): SectorId | undefined {
  return TRAVEL_SECTORS.find((sectorId) => sectorId === word);
}

/** Поиск по `Object.hasOwn`: слова вроде `constructor` или `__proto__` не должны находиться. */
function findKnown<T>(table: Readonly<Record<string, T>>, word: string): T | undefined {
  return Object.hasOwn(table, word) ? table[word] : undefined;
}

/**
 * Разбор строки терминала по белому списку команд (IA §3, Terminal). Ничего не исполняет и не
 * обращается к окружению: неизвестный ввод даёт `unknown` без эха и деталей.
 */
export function parseCommand(raw: string): TerminalCommand {
  if (raw.length > MAX_INPUT_LENGTH) {
    return unknownCommand;
  }

  const input = normalizeInput(raw);
  if (input === '') {
    return { type: TerminalCommandType.EMPTY };
  }

  const [word = '', argument, ...rest] = input.split(' ');

  if (argument === undefined) {
    const simple = findKnown(SIMPLE_COMMANDS, word);
    if (simple !== undefined) {
      return { type: simple };
    }
    const egg = findKnown(EASTER_EGGS, word);
    if (egg !== undefined) {
      return { type: TerminalCommandType.EASTER_EGG, egg };
    }
  }

  if (word === TerminalCommandType.TRAVEL) {
    const sectorId =
      argument === undefined || rest.length > 0 ? undefined : findTravelSector(argument);
    return sectorId === undefined
      ? { type: TerminalCommandType.USAGE, command: TerminalCommandType.TRAVEL }
      : { type: TerminalCommandType.TRAVEL, sectorId };
  }

  if (word === TerminalCommandType.INSPECT) {
    const valid =
      argument !== undefined && rest.length === 0 && INSPECT_TARGET_PATTERN.test(argument);
    return valid
      ? { type: TerminalCommandType.INSPECT, target: argument }
      : { type: TerminalCommandType.USAGE, command: TerminalCommandType.INSPECT };
  }

  return unknownCommand;
}
