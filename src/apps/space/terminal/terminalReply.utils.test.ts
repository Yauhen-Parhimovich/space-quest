import { describe, expect, it } from 'vitest';

import { createCaseStudy, createContentBundle, createSector } from '@modules/content/testing';

import { SPACE_TEXTS_RU } from '../model';
import { ProgressEventType } from '../progress';
import { TRAVEL_SECTORS } from './terminal.constants.ts';
import { TerminalCommandType, TerminalLineKind } from './terminal.enums.ts';
import { buildReply, getReplyLineKind } from './terminalReply.utils.ts';
import type { TerminalEnv } from './terminal.types.ts';

function createEnv(visited: readonly string[] = [], secrets: readonly string[] = []): TerminalEnv {
  const content = createContentBundle({
    sectors: [
      ...TRAVEL_SECTORS.map((id) => createSector({ id, name: id.toUpperCase() })),
      createSector({ id: 'echo', name: 'ECHO' }),
    ],
    caseStudies: [createCaseStudy({ id: 'G-01', slug: 'complex-forms', title: 'Complex forms' })],
  });
  return {
    texts: SPACE_TEXTS_RU.terminal,
    content,
    progress: {
      checkRecorded: (type, id) =>
        (type === ProgressEventType.SECTOR_VISIT && visited.includes(id)) ||
        (type === ProgressEventType.SECRET_FOUND && secrets.includes(id)),
      countEvents: () => 0,
    },
  };
}

describe('buildReply', () => {
  it('help lists every command', () => {
    const reply = buildReply({ type: TerminalCommandType.HELP }, createEnv());
    expect(reply.path).toBe('');
    expect(reply.lines.length).toBe(9);
  });

  it('map, journal and ship navigate', () => {
    const env = createEnv();
    expect(buildReply({ type: TerminalCommandType.MAP }, env).path).toBe('/');
    expect(buildReply({ type: TerminalCommandType.JOURNAL }, env).path).toBe('/journal');
    expect(buildReply({ type: TerminalCommandType.SHIP }, env).path).toBe('/ship');
  });

  it('travel opens the sector', () => {
    const reply = buildReply({ type: TerminalCommandType.TRAVEL, sectorId: 'forge' }, createEnv());
    expect(reply.path).toBe('/sector/forge');
  });

  it('scan marks visited systems and hides the secret one', () => {
    const reply = buildReply({ type: TerminalCommandType.SCAN }, createEnv(['forge']));
    expect(reply.lines.length).toBe(7);
    expect(reply.lines.join('\n')).not.toMatch(/echo/iu);
    expect(reply.lines[1]).toContain(SPACE_TEXTS_RU.terminal.scan.visited);
  });

  it('inspect finds a case by lower-case ID and rejects unknown ones', () => {
    const env = createEnv();
    const found = buildReply({ type: TerminalCommandType.INSPECT, target: 'g-01' }, env);
    expect(found.path).toBe('/mission/G-01');
    const missing = buildReply({ type: TerminalCommandType.INSPECT, target: 'nope' }, env);
    expect(missing).toEqual({ lines: [env.texts.inspectMissing], path: '' });
  });

  it('empty prints nothing, unknown does not echo the input', () => {
    const env = createEnv();
    expect(buildReply({ type: TerminalCommandType.EMPTY }, env).lines).toEqual([]);
    expect(buildReply({ type: TerminalCommandType.UNKNOWN }, env).lines).toEqual([
      env.texts.unknown,
    ]);
  });

  it('status reports progress counters', () => {
    const reply = buildReply({ type: TerminalCommandType.STATUS }, createEnv(['forge']));
    expect(reply.lines[0]).toMatch(/^Системы: 1\//u);
  });

  it('listen decodes the signal only after four fragments and only once', () => {
    const listen = { type: TerminalCommandType.LISTEN } as const;
    const four = ['echo-1', 'echo-2', 'echo-3', 'echo-4'];
    const weak = buildReply(listen, createEnv([], four.slice(0, 3)));
    expect(weak).toEqual({ lines: [SPACE_TEXTS_RU.terminal.listen.weak], path: '' });
    const decoded = buildReply(listen, createEnv([], four));
    expect(decoded.secret).toBe('echo-5');
    const repeat = buildReply(listen, createEnv([], [...four, 'echo-5']));
    expect(repeat.secret).toBeUndefined();
    expect(repeat.lines).toEqual([SPACE_TEXTS_RU.terminal.listen.repeat]);
  });
});

function getKind(raw: Parameters<typeof buildReply>[0]): TerminalLineKind {
  return getReplyLineKind(raw, buildReply(raw, createEnv()));
}

describe('getReplyLineKind', () => {
  it('marks unknown commands, usage hints and missing cases as errors', () => {
    expect(getKind({ type: TerminalCommandType.UNKNOWN })).toBe(TerminalLineKind.ERROR);
    expect(getKind({ type: TerminalCommandType.USAGE, command: TerminalCommandType.TRAVEL })).toBe(
      TerminalLineKind.ERROR,
    );
    expect(getKind({ type: TerminalCommandType.INSPECT, target: 'g-99' })).toBe(
      TerminalLineKind.ERROR,
    );
  });

  it('keeps regular replies as output', () => {
    expect(getKind({ type: TerminalCommandType.INSPECT, target: 'g-01' })).toBe(
      TerminalLineKind.OUTPUT,
    );
    expect(getKind({ type: TerminalCommandType.STATUS })).toBe(TerminalLineKind.OUTPUT);
  });
});
