import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';

import { createWidgetPreviewLabels, createWidgetTexts } from '@modules/framework-agnostic/testing';
import { createExperimentSession } from '@modules/lab';

import { createWidgetExperiment } from '../experiment';
import { WidgetFixture } from '../model';
import WidgetPreview from './WidgetPreview.vue';

function getOutput(fixture: WidgetFixture) {
  const session = createExperimentSession(createWidgetExperiment(createWidgetTexts()));
  session.loadFixture(fixture);
  return session.getSnapshot().output;
}

async function mountPreview(fixture: WidgetFixture) {
  const wrapper = mount(WidgetPreview, {
    props: { output: getOutput(fixture), labels: createWidgetPreviewLabels() },
    attachTo: document.body,
  });
  await flushPromises();
  return wrapper;
}

function getCounts(wrapper: Awaited<ReturnType<typeof mountPreview>>): string[] {
  return wrapper.findAll('dd').map((value) => value.text());
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('WidgetPreview', () => {
  it.each([WidgetFixture.CLEAN, WidgetFixture.LEAK, WidgetFixture.VANILLA_LEAK])(
    'measures as many listeners as the model predicts (%s)',
    async (fixture) => {
      const wrapper = await mountPreview(fixture);
      const [expected, measured] = getCounts(wrapper);
      expect(measured).toBe(expected);
      wrapper.unmount();
    },
  );

  it('renders the element in both hosts and reports events from either', async () => {
    const wrapper = await mountPreview(WidgetFixture.CLEAN);
    const widgets = document.querySelectorAll('dq-rating');
    expect(widgets).toHaveLength(2);
    widgets[1]?.shadowRoot?.querySelectorAll('button')[4]?.click();
    await flushPromises();
    expect(wrapper.get('[aria-live]').text()).toBe(
      'Vanilla host: dq-rate { value: 5, previous: 3 }',
    );
    wrapper.unmount();
  });

  it('re-runs the cycles when the input changes', async () => {
    const wrapper = await mountPreview(WidgetFixture.CLEAN);
    await wrapper.setProps({ output: getOutput(WidgetFixture.LEAK) });
    await flushPromises();
    expect(getCounts(wrapper)).toEqual(['5', '5', '3']);
    wrapper.unmount();
  });
});
