import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';

import { WorkspaceTab } from '@modules/lab';
import { createDemoLabels } from '@modules/lab/testing';
import type { Locale } from '@modules/content';

import { LAB_DEMOS, LabDemo } from '../model';
import LabDemoHost from './LabDemoHost.vue';

const locales: readonly Locale[] = ['ru', 'en'];

describe('LabDemoHost', () => {
  // Каждая песочница грузится лениво и собирает воркспейс на обеих локалях.
  it.each(LAB_DEMOS.flatMap((demo) => locales.map((locale) => [demo, locale] as const)))(
    'renders %s in %s',
    async (demo, locale) => {
      const wrapper = mount(LabDemoHost, {
        props: { demo, locale, labels: createDemoLabels(), tab: WorkspaceTab.DEMO },
      });
      await vi.waitFor(() => expect(wrapper.find('[role="tablist"]').exists()).toBe(true));

      expect(wrapper.find('[role="tabpanel"]').text()).not.toBe('');
      wrapper.unmount();
    },
  );

  it('passes tab changes up through v-model', async () => {
    const wrapper = mount(LabDemoHost, {
      props: {
        demo: LabDemo.PLAN_FORM,
        locale: 'en',
        labels: createDemoLabels(),
        tab: WorkspaceTab.DEMO,
      },
    });
    await vi.waitFor(() => expect(wrapper.find('[role="tab"]').exists()).toBe(true));

    await wrapper.findAll('[role="tab"]')[1]?.trigger('click');

    expect(wrapper.emitted('update:tab')?.[0]).toEqual([WorkspaceTab.CODE]);
    wrapper.unmount();
  });
});
