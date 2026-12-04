import { describe, expect, it } from 'vitest';

import { EasterEggId, TerminalCommandType } from './terminal.enums.ts';
import { completeInput, parseCommand } from './terminal.utils.ts';

describe('parseCommand', () => {
  it('parses commands without arguments', () => {
    for (const word of ['help', 'map', 'status', 'scan', 'journal', 'ship']) {
      expect(parseCommand(word)).toEqual({ type: word });
    }
  });

  it('ignores case and extra whitespace', () => {
    expect(parseCommand('  HeLp  ')).toEqual({ type: TerminalCommandType.HELP });
    expect(parseCommand('  Travel \t  FORGE ')).toEqual({
      type: TerminalCommandType.TRAVEL,
      sectorId: 'forge',
    });
  });

  it('travels only to visible sectors', () => {
    for (const id of ['forge', 'helix', 'chronos', 'asterion', 'nexus', 'relay']) {
      expect(parseCommand(`travel ${id}`)).toEqual({
        type: TerminalCommandType.TRAVEL,
        sectorId: id,
      });
    }
    const usage = { type: TerminalCommandType.USAGE, command: TerminalCommandType.TRAVEL };
    expect(parseCommand('travel echo')).toEqual(usage);
    expect(parseCommand('travel')).toEqual(usage);
    expect(parseCommand('travel mars')).toEqual(usage);
    expect(parseCommand('travel forge helix')).toEqual(usage);
  });

  it('accepts only well-formed inspect targets', () => {
    expect(parseCommand('inspect forms')).toEqual({
      type: TerminalCommandType.INSPECT,
      target: 'forms',
    });
    expect(parseCommand('inspect G-01')).toEqual({
      type: TerminalCommandType.INSPECT,
      target: 'g-01',
    });
    const usage = { type: TerminalCommandType.USAGE, command: TerminalCommandType.INSPECT };
    expect(parseCommand('inspect')).toEqual(usage);
    expect(parseCommand('inspect ../etc/passwd')).toEqual(usage);
    expect(parseCommand('inspect a b')).toEqual(usage);
    expect(parseCommand(`inspect ${'a'.repeat(41)}`)).toEqual(usage);
  });

  it('recognises easter eggs', () => {
    expect(parseCommand('coffee')).toEqual({
      type: TerminalCommandType.EASTER_EGG,
      egg: EasterEggId.COFFEE,
    });
    expect(parseCommand('42')).toEqual({
      type: TerminalCommandType.EASTER_EGG,
      egg: EasterEggId.ANSWER,
    });
  });

  it('recognises the hidden listen command but does not complete it', () => {
    expect(parseCommand('  LISTEN ')).toEqual({ type: TerminalCommandType.LISTEN });
    expect(parseCommand('listen now')).toEqual({ type: TerminalCommandType.UNKNOWN });
    expect(completeInput('lis')).toBe('lis');
  });

  it('treats empty input as empty', () => {
    expect(parseCommand('')).toEqual({ type: TerminalCommandType.EMPTY });
    expect(parseCommand('   ')).toEqual({ type: TerminalCommandType.EMPTY });
  });

  it('never executes or echoes anything outside the whitelist', () => {
    const unknown = { type: TerminalCommandType.UNKNOWN };
    for (const input of [
      'ls',
      'rm -rf /',
      'cat /etc/passwd',
      'help; ls',
      'map && ship',
      'constructor',
      '__proto__',
      'toString',
      'hasOwnProperty',
      'help me',
      'scan now',
      'coffee please',
      '$(whoami)',
      'a'.repeat(101),
    ]) {
      expect(parseCommand(input)).toEqual(unknown);
    }
  });
});

describe('completeInput', () => {
  it('completes a unique command word', () => {
    expect(completeInput('sta')).toBe('status');
    expect(completeInput('tra')).toBe('travel ');
  });

  it('completes the system after travel', () => {
    expect(completeInput('travel fo')).toBe('travel forge');
  });

  it('leaves ambiguous, unknown and hidden input as is', () => {
    expect(completeInput('s')).toBe('s');
    expect(completeInput('zzz')).toBe('zzz');
    expect(completeInput('travel e')).toBe('travel e');
    expect(completeInput('cof')).toBe('cof');
  });
});
