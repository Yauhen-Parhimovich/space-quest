import type { ContentBundle } from '@modules/content';

import { getListenResult, LISTEN_FRAGMENT, ListenResult } from '../echo';
import { getMissionPath, NAV_ROUTES, RouteName } from '../model';
import { ProgressEventType } from '../progress';
import { getSectorPath } from '../scene';
import { HELP_ORDER, TRAVEL_SECTORS } from './terminal.constants.ts';
import { TerminalCommandType, TerminalLineKind } from './terminal.enums.ts';
import type {
  NavCommandType,
  TerminalCommand,
  TerminalEnv,
  TerminalReply,
} from './terminal.types.ts';

const navRouteByCommand: Record<NavCommandType, RouteName> = {
  [TerminalCommandType.MAP]: RouteName.GALAXY,
  [TerminalCommandType.JOURNAL]: RouteName.JOURNAL,
  [TerminalCommandType.SHIP]: RouteName.SHIP,
};

function say(...lines: string[]): TerminalReply {
  return { lines, path: '' };
}

function goTo(path: string, ...lines: string[]): TerminalReply {
  return { lines, path };
}

function getNavPath(command: NavCommandType): string {
  const name = navRouteByCommand[command];
  return NAV_ROUTES.find((route) => route.name === name)?.path ?? '/';
}

/** Кейс по ID или slug: парсер отдаёт аргумент в нижнем регистре, ID в контенте — в верхнем. */
function findCaseByTarget(content: ContentBundle, target: string) {
  return content.caseStudies.find(
    (item) => item.id.toLowerCase() === target || item.slug.toLowerCase() === target,
  );
}

function buildStatus({ texts, content, progress }: TerminalEnv): TerminalReply {
  const visited = content.sectors.filter((sector) =>
    progress.checkRecorded(ProgressEventType.SECTOR_VISIT, sector.id),
  ).length;
  const inspected = progress.countEvents(ProgressEventType.CASE_INSPECTED);
  const experiments = progress.countEvents(ProgressEventType.LAB_EXPERIMENT);
  return say(
    `${texts.status.sectors}: ${visited}/${content.sectors.length}`,
    `${texts.status.cases}: ${inspected}/${content.caseStudies.length}`,
    `${texts.status.experiments}: ${experiments}`,
  );
}

/** Сканирование: видимые системы и отметка посещения; скрытый сектор в список не попадает. */
function buildScan({ texts, content, progress }: TerminalEnv): TerminalReply {
  const lines = TRAVEL_SECTORS.flatMap((sectorId) => {
    const sector = content.sectors.find((item) => item.id === sectorId);
    if (sector === undefined) {
      return [];
    }
    const mark = progress.checkRecorded(ProgressEventType.SECTOR_VISIT, sector.id)
      ? texts.scan.visited
      : texts.scan.unvisited;
    return [`${sector.name} — ${mark}`];
  });
  return say(texts.scan.title, ...lines);
}

function buildInspect(env: TerminalEnv, target: string): TerminalReply {
  const item = findCaseByTarget(env.content, target);
  return item === undefined
    ? say(env.texts.inspectMissing)
    : goTo(getMissionPath(item.id), `${env.texts.opening} ${item.title}`);
}

function buildTravel(env: TerminalEnv, sectorId: string): TerminalReply {
  const sector = env.content.sectors.find((item) => item.id === sectorId);
  return sector === undefined
    ? say(env.texts.unknown)
    : goTo(getSectorPath(sector.id), `${env.texts.opening} ${sector.name}`);
}

/** Скрытая команда ECHO: после четырёх фрагментов расшифровывает сигнал и выдаёт пятый. */
function buildListen({ texts, progress }: TerminalEnv): TerminalReply {
  const result = getListenResult((fragment) =>
    progress.checkRecorded(ProgressEventType.SECRET_FOUND, fragment),
  );
  const reply = say(texts.listen[result]);
  return result === ListenResult.DECODED ? { ...reply, secret: LISTEN_FRAGMENT } : reply;
}

function buildHelp({ texts }: TerminalEnv): TerminalReply {
  return say(texts.helpTitle, ...HELP_ORDER.map((name) => `${name} — ${texts.commands[name]}`));
}

/**
 * Ответ на разобранную команду: строки вывода и, если нужно, путь перехода. Чистая функция —
 * переход и запись в журнал выполняет экран. Пустая команда ничего не выводит.
 */
export function buildReply(command: TerminalCommand, env: TerminalEnv): TerminalReply {
  switch (command.type) {
    case TerminalCommandType.HELP:
      return buildHelp(env);
    case TerminalCommandType.MAP:
    case TerminalCommandType.JOURNAL:
    case TerminalCommandType.SHIP:
      return goTo(
        getNavPath(command.type),
        `${env.texts.opening} ${env.texts.destinations[command.type]}`,
      );
    case TerminalCommandType.TRAVEL:
      return buildTravel(env, command.sectorId);
    case TerminalCommandType.STATUS:
      return buildStatus(env);
    case TerminalCommandType.SCAN:
      return buildScan(env);
    case TerminalCommandType.INSPECT:
      return buildInspect(env, command.target);
    case TerminalCommandType.LISTEN:
      return buildListen(env);
    case TerminalCommandType.EASTER_EGG:
      return say(env.texts.eggs[command.egg]);
    case TerminalCommandType.USAGE:
      return say(env.texts.usage[command.command]);
    case TerminalCommandType.EMPTY:
      return say();
    case TerminalCommandType.UNKNOWN:
    default:
      return say(env.texts.unknown);
  }
}

/**
 * Вид строк ответа: ошибка — неизвестная команда, неверный аргумент или кейс, которого нет
 * (у `inspect` без перехода). Остальное — обычный вывод.
 */
export function getReplyLineKind(command: TerminalCommand, reply: TerminalReply): TerminalLineKind {
  const isError =
    command.type === TerminalCommandType.UNKNOWN ||
    command.type === TerminalCommandType.USAGE ||
    (command.type === TerminalCommandType.INSPECT && reply.path === '');
  return isError ? TerminalLineKind.ERROR : TerminalLineKind.OUTPUT;
}
