import { mount } from '@vue/test-utils';
import { LabFilter } from '~/model';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import LabFilterBar from './LabFilterBar.vue';

describe('LabFilterBar', () => {
  beforeEach(() => {
    // Глобальный composable Nuxt: в unit-тесте ключ перевода и есть подпись.
    vi.stubGlobal('useI18n', () => ({ t: (key: string) => key }));
  });

  it('marks the selected filter as pressed', () => {
    const wrapper = mount(LabFilterBar, { props: { filter: LabFilter.DEMO } });
    expect(wrapper.get('[role="group"]').attributes('aria-label')).toBe('lab.filters.label');
    const buttons = wrapper.findAll('button');
    expect(buttons.map((button) => button.text())).toEqual([
      'lab.filters.all',
      'lab.filters.demo',
      'lab.filters.planned',
    ]);
    expect(buttons.map((button) => button.attributes('aria-pressed'))).toEqual([
      'false',
      'true',
      'false',
    ]);
  });

  it('emits the chosen filter', async () => {
    const wrapper = mount(LabFilterBar, { props: { filter: LabFilter.ALL } });
    await wrapper.findAll('button')[2]?.trigger('click');
    expect(wrapper.emitted('update:filter')).toEqual([[LabFilter.PLANNED]]);
  });

  it('disables every filter while the catalog is unavailable', () => {
    const wrapper = mount(LabFilterBar, { props: { filter: LabFilter.ALL, disabled: true } });
    expect(wrapper.findAll('button').every((button) => button.attributes('disabled') === '')).toBe(
      true,
    );
  });
});
