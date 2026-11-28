import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, shallowRef } from 'vue';

import AppTabs from './AppTabs.vue';

const tabs = [
  { id: 'brief', label: 'Brief' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'explore', label: 'Explore' },
];

const TabsHost = defineComponent({
  components: { AppTabs },
  setup() {
    const active = shallowRef('brief');
    return { active, tabs };
  },
  template: `
    <app-tabs v-model="active" :tabs="tabs" label="Layers">
      <template #default="{ activeId }">Panel {{ activeId }}</template>
    </app-tabs>
  `,
});

function mountTabs() {
  return mount(TabsHost, { attachTo: document.body });
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('AppTabs', () => {
  it('links the tablist, tabs and panel with ARIA', () => {
    const wrapper = mountTabs();
    expect(wrapper.get('[role="tablist"]').attributes('aria-label')).toBe('Layers');

    const selected = wrapper.get('[aria-selected="true"]');
    const panel = wrapper.get('[role="tabpanel"]');
    expect(selected.text()).toBe('Brief');
    expect(selected.attributes('tabindex')).toBe('0');
    expect(selected.attributes('aria-controls')).toBe(panel.attributes('id'));
    expect(panel.attributes('aria-labelledby')).toBe(selected.attributes('id'));
    expect(panel.text()).toBe('Panel brief');
    expect(wrapper.findAll('[tabindex="-1"]')).toHaveLength(2);
  });

  it('selects a tab on click', async () => {
    const wrapper = mountTabs();
    await wrapper.findAll('[role="tab"]')[2]?.trigger('click');
    expect(wrapper.get('[role="tabpanel"]').text()).toBe('Panel explore');
  });

  it('moves selection and focus with arrows, Home and End, wrapping around', async () => {
    const wrapper = mountTabs();
    const list = wrapper.get('[role="tablist"]');

    await list.trigger('keydown', { key: 'ArrowLeft' });
    expect(wrapper.get('[aria-selected="true"]').text()).toBe('Explore');
    expect(document.activeElement?.textContent.trim()).toBe('Explore');

    await list.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.get('[aria-selected="true"]').text()).toBe('Brief');

    await list.trigger('keydown', { key: 'End' });
    expect(wrapper.get('[aria-selected="true"]').text()).toBe('Explore');

    await list.trigger('keydown', { key: 'Home' });
    expect(wrapper.get('[aria-selected="true"]').text()).toBe('Brief');
  });

  it('ignores unrelated keys', async () => {
    const wrapper = mountTabs();
    await wrapper.get('[role="tablist"]').trigger('keydown', { key: 'Enter' });
    expect(wrapper.get('[aria-selected="true"]').text()).toBe('Brief');
  });
});
