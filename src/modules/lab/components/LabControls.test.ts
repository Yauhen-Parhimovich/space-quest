import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { ControlKind } from '../model';
import LabControls from './LabControls.vue';

describe('LabControls slider', () => {
  it('applies the value while dragging and shows the current number', async () => {
    const wrapper = mount(LabControls, {
      props: {
        legend: 'Parameters',
        input: { speed: 0.5 },
        controls: [
          {
            kind: ControlKind.NUMBER,
            id: 'speed',
            label: 'Speed',
            min: 0,
            max: 2,
            step: 0.1,
            slider: true,
          },
        ],
      },
    });
    const slider = wrapper.get<HTMLInputElement>('input[type="range"]');
    expect(wrapper.get('output').text()).toBe('0.5');

    slider.element.value = '1.2';
    await slider.trigger('input');
    expect(wrapper.emitted('change')).toEqual([['speed', '1.2']]);

    await wrapper.setProps({ input: { speed: 1.2 } });
    expect(wrapper.get('output').text()).toBe('1.2');
    expect(slider.element.value).toBe('1.2');
  });
});
