import { describe, expect, it } from 'vitest';

import { createExperimentSession } from '@modules/lab';
import { createNebulaTexts } from '@modules/shader-nebula/testing';

import { NebulaFixture } from '../model';
import { createNebulaExperiment } from './nebulaExperiment.ts';

function createSession() {
  return createExperimentSession(createNebulaExperiment(createNebulaTexts()));
}

describe('createNebulaExperiment', () => {
  it('clamps sliders to their limits and stays valid', () => {
    const session = createSession();
    session.setControl('octaves', '40');
    session.setControl('speed', '-3');

    const { output, valid } = session.getSnapshot();
    expect(output).toMatchObject({ octaves: 6, speed: 0, noiseSamples: 18 });
    expect(valid).toBe(true);
  });

  it.each(Object.values(NebulaFixture))('keeps the %s fixture on the slider grid', (id) => {
    const session = createSession();
    session.loadFixture(id);
    const { input } = session.getSnapshot();

    // Значение по сетке не меняется при повторном вводе — `setControl` возвращает `false`.
    for (const [key, value] of Object.entries(input)) {
      expect(session.setControl(key, value)).toBe(false);
    }
  });

  it('stops the flow in the still fixture', () => {
    const session = createSession();
    session.loadFixture(NebulaFixture.STILL);
    expect(session.getSnapshot().output.speed).toBe(0);
  });
});
