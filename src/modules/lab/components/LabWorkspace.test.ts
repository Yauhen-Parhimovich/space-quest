import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, shallowRef } from 'vue';

import {
  createDemoExperiment,
  createDemoLabels,
  createDemoPresentation,
} from '@modules/lab/testing';

import { useExperiment } from '../composables';
import { createExperimentSession } from '../core';
import { WorkspaceTab } from '../model';
import LabWorkspace from './LabWorkspace.vue';

const WorkspaceHost = defineComponent({
  components: { LabWorkspace },
  props: { withVisual: { type: Boolean, default: true } },
  setup() {
    const experiment = useExperiment(createDemoExperiment());
    const tab = shallowRef<WorkspaceTab>(WorkspaceTab.DEMO);
    return {
      experiment,
      snapshot: experiment.snapshot,
      tab,
      labels: createDemoLabels(),
      presentation: createDemoPresentation(),
    };
  },
  template: `
    <lab-workspace
      v-model:tab="tab"
      :definition="experiment.definition"
      :snapshot="snapshot"
      :presentation="presentation"
      :labels="labels"
      @control-change="experiment.setControl"
      @fixture-select="experiment.loadFixture"
      @reset="experiment.reset"
    >
      <template v-if="withVisual" #visual="{ snapshot: state }">
        <output data-test="usage">{{ state.output.usage }}</output>
      </template>
    </lab-workspace>
  `,
});

function mountWorkspace(withVisual = true) {
  return mount(WorkspaceHost, { attachTo: document.body, props: { withVisual } });
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('LabWorkspace', () => {
  it('renders the task, synthetic badge, controls from the definition and the visual slot', () => {
    const wrapper = mountWorkspace();
    expect(wrapper.text()).toContain('Change resources and the plan limit');
    expect(wrapper.text()).toContain('DEMO / SYNTHETIC');
    expect(wrapper.findAll('.lab-controls__field')).toHaveLength(5);
    expect(wrapper.get('[data-test="usage"]').text()).toBe('80');
    expect(wrapper.get('[role="status"]').text()).toContain('Valid');
  });

  it('applies number controls on change, marks invalid fields and syncs clamped values', async () => {
    const wrapper = mountWorkspace();
    const resources = wrapper.get<HTMLInputElement>('input[type="number"]');
    await resources.setValue('99');
    await resources.trigger('change');
    expect(resources.element.value).toBe('50');
    expect(resources.attributes('aria-invalid')).toBe('true');
    expect(wrapper.get('[role="status"]').text()).toContain('Invariant violated');
    expect(wrapper.text()).toContain('resources-over-limit');
    expect(wrapper.text()).toContain('#1 · Control · resources = 50');
  });

  it('restores the field when a number is rejected', async () => {
    const wrapper = mountWorkspace();
    const resources = wrapper.get<HTMLInputElement>('input[type="number"]');
    await resources.setValue('');
    await resources.trigger('change');
    expect(resources.element.value).toBe('12');
    expect(wrapper.text()).toContain('No actions yet.');
  });

  it('handles select, toggle and text controls', async () => {
    const wrapper = mountWorkspace();
    const selects = wrapper.findAll('select');
    await selects[1]?.setValue('premium');
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper.get('input[type="text"]').setValue('a very long note');
    const state = wrapper.get('pre').text();
    expect(state).toContain('"plan": "premium"');
    expect(state).toContain('"notify": true');
    expect(state).toContain('"note": "a very long "');
  });

  it('loads a fixture with its description and resets to the default one', async () => {
    const wrapper = mountWorkspace();
    await wrapper.get('select').setValue('over-limit');
    expect(wrapper.text()).toContain('Resources exceed the plan limit.');
    expect(wrapper.get('select').attributes('aria-describedby')).toBeDefined();
    await wrapper.get('button.app-button').trigger('click');
    expect(wrapper.get<HTMLSelectElement>('select').element.value).toBe('valid');
    expect(wrapper.text()).toContain('#2 · Reset · valid');
  });

  it('switches to code and story tabs', async () => {
    const wrapper = mountWorkspace();
    const tabs = wrapper.findAll('[role="tab"]');
    await tabs[1]?.trigger('click');
    expect(wrapper.get('figcaption').text()).toBe('invariant.ts');
    expect(wrapper.get('code').text()).toContain('checkLimit');
    await tabs[2]?.trigger('click');
    expect(wrapper.text()).toContain('cross-field invariants');
  });

  it('does not render hidden controls edited by the visual', () => {
    const experiment = createDemoExperiment();
    const definition = {
      ...experiment,
      controls: experiment.controls.map((control, index) =>
        index === 0 ? { ...control, hidden: true } : control,
      ),
    };
    const session = createExperimentSession(definition);
    const wrapper = mount(LabWorkspace, {
      props: {
        definition,
        snapshot: session.getSnapshot(),
        presentation: createDemoPresentation(),
        labels: createDemoLabels(),
      },
    });
    expect(wrapper.findAll('.lab-controls__field')).toHaveLength(experiment.controls.length - 1);
  });

  it('collapses to a single column without a visual slot', () => {
    const wrapper = mountWorkspace(false);
    expect(wrapper.find('.lab-workspace__grid--single').exists()).toBe(true);
    expect(wrapper.text()).not.toContain('Visualization');
  });
});
