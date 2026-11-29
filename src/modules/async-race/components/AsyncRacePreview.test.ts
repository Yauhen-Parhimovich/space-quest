import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { createAsyncRacePreviewLabels, createAsyncRaceTexts } from '@modules/async-race/testing';
import { createExperimentSession } from '@modules/lab';

import { createAsyncRaceExperiment } from '../experiment';
import { RaceFixture } from '../model';
import AsyncRacePreview from './AsyncRacePreview.vue';

function mountPreview(fixture: RaceFixture) {
  const session = createExperimentSession(createAsyncRaceExperiment(createAsyncRaceTexts()));
  session.loadFixture(fixture);
  return mount(AsyncRacePreview, {
    props: { output: session.getSnapshot().output, labels: createAsyncRacePreviewLabels() },
  });
}

describe('AsyncRacePreview', () => {
  it('marks the screen as stale and highlights what is shown', () => {
    const wrapper = mountPreview(RaceFixture.STALE);
    expect(wrapper.get('[role="status"]').text()).toContain('Stale');
    expect(wrapper.get('.async-race-preview__query--stale').text()).toBe('Results forap');
  });

  it('draws a lane per request and lists every event', () => {
    const wrapper = mountPreview(RaceFixture.ABORT);
    expect(wrapper.get('[role="status"]').text()).toContain('Fresh');
    const lanes = wrapper.findAll('.async-race-preview__track');
    expect(lanes.map((lane) => lane.classes())).toEqual([
      expect.arrayContaining(['async-race-preview__track--aborted']),
      expect.arrayContaining(['async-race-preview__track--applied']),
    ]);
    expect(lanes[0]?.get('.async-race-preview__bar').attributes('style')).toContain(
      '--track-size: 42.857142857142854%',
    );
    expect(wrapper.findAll('tbody tr').map((row) => row.text())).toEqual([
      '0 ms#1 apsent',
      '300 ms#2 applesent',
      '300 ms#1 apaborted',
      '700 ms#2 appleapplied',
    ]);
  });
});
