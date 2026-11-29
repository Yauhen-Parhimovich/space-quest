import { describe, expect, it } from 'vitest';

import { ControlKind } from '../model';
import { toControlValue } from './control.utils.ts';
import type { ControlDefinition } from '../model';

const numberControl: ControlDefinition = {
  kind: ControlKind.NUMBER,
  id: 'count',
  label: 'Count',
  min: 1,
  max: 10,
  step: 0.5,
};

describe('toControlValue', () => {
  it('clamps numbers to the range and snaps them to the step grid', () => {
    expect(toControlValue(numberControl, 4.3)).toBe(4.5);
    expect(toControlValue(numberControl, 0)).toBe(1);
    expect(toControlValue(numberControl, 99)).toBe(10);
    expect(toControlValue({ ...numberControl, step: 0.1, min: 0 }, 0.30000000000000004)).toBe(0.3);
  });

  it('parses numeric strings and rejects non-numbers', () => {
    expect(toControlValue(numberControl, '7')).toBe(7);
    expect(toControlValue(numberControl, '')).toBeUndefined();
    expect(toControlValue(numberControl, 'abc')).toBeUndefined();
    expect(toControlValue(numberControl, Number.NaN)).toBeUndefined();
    expect(toControlValue(numberControl, true)).toBeUndefined();
  });

  it('accepts only known select options', () => {
    const control: ControlDefinition = {
      kind: ControlKind.SELECT,
      id: 'plan',
      label: 'Plan',
      options: [{ value: 'a', label: 'A' }],
    };
    expect(toControlValue(control, 'a')).toBe('a');
    expect(toControlValue(control, 'b')).toBeUndefined();
  });

  it('accepts only booleans for toggles', () => {
    const control: ControlDefinition = { kind: ControlKind.TOGGLE, id: 'on', label: 'On' };
    expect(toControlValue(control, false)).toBe(false);
    expect(toControlValue(control, 'true')).toBeUndefined();
  });

  it('truncates text to maxLength', () => {
    const control: ControlDefinition = {
      kind: ControlKind.TEXT,
      id: 't',
      label: 'T',
      maxLength: 3,
    };
    expect(toControlValue(control, 'abcdef')).toBe('abc');
    expect(toControlValue({ kind: ControlKind.TEXT, id: 't', label: 'T' }, 'abcdef')).toBe(
      'abcdef',
    );
    expect(toControlValue(control, 1)).toBeUndefined();
  });
});
