import type { ContentBundle, SectorId } from '@modules/content';

import type { ListenResult } from '../echo';
import type { EchoFragment } from '../journal';
import type { ProgressEventType } from '../progress';
import type { EasterEggId, TerminalCommandType } from './terminal.enums.ts';

export type SimpleCommandType =
  | typeof TerminalCommandType.HELP
  | typeof TerminalCommandType.MAP
  | typeof TerminalCommandType.STATUS
  | typeof TerminalCommandType.SCAN
  | typeof TerminalCommandType.JOURNAL
  | typeof TerminalCommandType.SHIP;

/** Команды, у которых есть аргумент и, значит, подсказка по использованию. */
type UsageCommandType = typeof TerminalCommandType.TRAVEL | typeof TerminalCommandType.INSPECT;

/**
 * Результат разбора строки. Парсер чистый: не знает про роутер, прогресс и тексты, а ввод
 * пользователя в результат не попадает (кроме проверенного аргумента `inspect`).
 */
export type TerminalCommand =
  | { type: SimpleCommandType }
  | { type: typeof TerminalCommandType.TRAVEL; sectorId: SectorId }
  /** `target` — slug или ID кейса, прошедший проверку формата; существование проверяет вызывающий. */
  | { type: typeof TerminalCommandType.INSPECT; target: string }
  | { type: typeof TerminalCommandType.LISTEN }
  | { type: typeof TerminalCommandType.EASTER_EGG; egg: EasterEggId }
  | { type: typeof TerminalCommandType.EMPTY }
  | { type: typeof TerminalCommandType.USAGE; command: UsageCommandType }
  | { type: typeof TerminalCommandType.UNKNOWN };

/** Команды-переходы без аргумента: у каждой есть своя подпись цели. */
export type NavCommandType =
  | typeof TerminalCommandType.MAP
  | typeof TerminalCommandType.JOURNAL
  | typeof TerminalCommandType.SHIP;

/** Все команды белого списка: для справки и подписей. */
export type CommandName = SimpleCommandType | UsageCommandType;

/** Строки интерфейса терминала (RU/EN) и ответов на команды. */
export type TerminalTexts = {
  inputLabel: string;
  logLabel: string;
  submit: string;
  welcome: string;
  helpTitle: string;
  /** Описания команд для `help`; у `travel` и `inspect` в описании есть синтаксис. */
  commands: Record<CommandName, string>;
  /** Подсказки по использованию команд с аргументом. */
  usage: Record<UsageCommandType, string>;
  unknown: string;
  inspectMissing: string;
  /** Начало ответа при переходе: «Открываю: …». */
  opening: string;
  destinations: Record<NavCommandType, string>;
  status: { sectors: string; cases: string; experiments: string };
  scan: { title: string; visited: string; unvisited: string };
  eggs: Record<EasterEggId, string>;
  /** Ответы скрытой команды `listen`. */
  listen: Record<ListenResult, string>;
  buttonsTitle: string;
  /** Коды над заголовками панелей (латиницей в обеих локалях): «TERMINAL LOG / …». */
  codes: { log: string; commands: string; travel: string; inspect: string };
  /** Статус связи в шапке журнала. */
  online: string;
  /** Подсказка в поле ввода: дополнение и история. */
  inputHint: string;
  buttonsLead: string;
  /** Короткие подписи кнопок команд. */
  buttonHints: Record<SimpleCommandType, string>;
  travelTitle: string;
  inspectTitle: string;
  inspectPlaceholder: string;
  /** Подсказка внизу панели команд; во 2D — с примечанием про статичный кадр. */
  footnote: string;
  footnoteFlat: string;
};

/** Доступ к прогрессу, который нужен ответам: две операции стора, без самого стора. */
type TerminalProgress = {
  checkRecorded: (type: ProgressEventType, id: string) => boolean;
  countEvents: (type: ProgressEventType) => number;
};

/** Всё окружение, от которого зависят ответы: тексты, публичный контент и прогресс. */
export type TerminalEnv = {
  texts: TerminalTexts;
  content: ContentBundle;
  progress: TerminalProgress;
};

/**
 * Ответ на команду: строки для вывода, путь перехода (пустая строка — остаёмся на экране) и
 * фрагмент ECHO, который экран должен записать в прогресс.
 */
export type TerminalReply = { lines: string[]; path: string; secret?: EchoFragment };
