import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import HudFlightRadar from './HudFlightRadar.vue';

const systems = [
  { id: 'forge', name: 'FORGE', position: { x: 0.3, y: 0.3 } },
  { id: 'relay', name: 'RELAY', position: { x: 0.9, y: 0.8 } },
];

function mountRadar(courseId?: string) {
  return mount(HudFlightRadar, {
    props: {
      title: 'Радар',
      summary: 'Ближайшая система FORGE',
      systems,
      ship: { position: { x: 0.32, y: 0.3 }, heading: Math.PI / 2 },
      scanRadius: 0.08,
      ...(courseId === undefined ? {} : { courseId }),
    },
  });
}

describe('HudFlightRadar', () => {
  it('names the map for screen readers and marks systems in scan range', () => {
    const wrapper = mountRadar();
    expect(wrapper.get('figcaption').text()).toBe('Радар');
    expect(wrapper.get('svg').attributes('aria-label')).toBe('Ближайшая система FORGE');
    expect(wrapper.findAll('.hud-flight-radar__system--near')).toHaveLength(1);
    expect(wrapper.get('.hud-flight-radar__system--near').text()).toBe('FORGE');
    expect(wrapper.get('.hud-flight-radar__ship').attributes('transform')).toBe(
      'translate(32 30) rotate(90)',
    );
    expect(wrapper.get('.hud-flight-radar__scan').attributes('r')).toBe('8');
    expect(wrapper.find('.hud-flight-radar__course').exists()).toBe(false);
  });

  it('draws the course line to the autopilot target and anchors edge names to the left', () => {
    const wrapper = mountRadar('relay');
    const line = wrapper.get('.hud-flight-radar__course');
    expect(line.attributes()).toMatchObject({ x1: '32', y1: '30', x2: '90', y2: '80' });
    expect(wrapper.get('.hud-flight-radar__system--course').text()).toBe('RELAY');
    expect(wrapper.find('.hud-flight-radar__system--end').exists()).toBe(true);
  });
});
