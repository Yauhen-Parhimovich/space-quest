import { flushPromises, mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { nextTick } from 'vue';

import {
  createCameraRequest,
  createGalaxyScene,
  createSectorScene,
} from '@modules/renderer/testing';

import { CameraTransition, QualityPreset, RenderMode } from '../model';
import FlatRenderHost from './FlatRenderHost.vue';
import type { FlatRenderHostProps } from './FlatRenderHost.types.ts';

function mountHost(props: Partial<FlatRenderHostProps> = {}) {
  return mount(FlatRenderHost, {
    props: {
      scene: createGalaxyScene(),
      label: 'Galaxy map',
      camera: createCameraRequest(),
      quality: QualityPreset.LOW,
      reducedMotion: true,
      ...props,
    },
    slots: { default: '<p class="hud">HUD</p>' },
    attachTo: document.body,
  });
}

describe('FlatRenderHost', () => {
  it('renders every node as a labelled button in a named list', () => {
    const wrapper = mountHost();
    expect(wrapper.get('ul').attributes('aria-label')).toBe('Galaxy map');
    expect(wrapper.findAll('button').map((button) => button.text())).toEqual([
      'Alpha',
      'Beta',
      'Gamma',
      'Delta Station',
    ]);
    expect(wrapper.get('.hud').text()).toBe('HUD');
    wrapper.unmount();
  });

  it('reports ready in 2d mode and an instant camera arrival', async () => {
    const wrapper = mountHost({ camera: createCameraRequest('beta') });
    await nextTick();
    expect(wrapper.emitted('ready')).toEqual([[RenderMode.FLAT]]);
    expect(wrapper.emitted('flight-done')).toEqual([
      [{ targetId: 'beta', transition: CameraTransition.CUT }],
    ]);
    wrapper.unmount();
  });

  it('marks the camera target and makes it the tab stop', () => {
    const wrapper = mountHost({ camera: createCameraRequest('gamma') });
    const buttons = wrapper.findAll('button');
    expect(buttons.map((button) => button.attributes('aria-current'))).toEqual([
      undefined,
      undefined,
      'location',
      undefined,
    ]);
    expect(buttons.map((button) => button.attributes('tabindex'))).toEqual(['-1', '-1', '0', '-1']);
    wrapper.unmount();
  });

  it('emits select on click', async () => {
    const wrapper = mountHost();
    await wrapper.findAll('button')[1]?.trigger('click');
    expect(wrapper.emitted('select')).toEqual([['beta']]);
    wrapper.unmount();
  });

  it('moves focus with arrow keys and wraps around', async () => {
    const wrapper = mountHost();
    await wrapper.get('ul').trigger('keydown', { key: 'ArrowLeft' });
    const last = wrapper.findAll('button')[3];
    expect(document.activeElement).toBe(last?.element);
    expect(last?.attributes('tabindex')).toBe('0');
    wrapper.unmount();
  });

  it('draws routes only on the galaxy map and a central body only in a sector', async () => {
    const wrapper = mountHost();
    expect(wrapper.findAll('line')).toHaveLength(3);
    expect(wrapper.find('.flat-render-host__body').exists()).toBe(false);

    await wrapper.setProps({ scene: createSectorScene() });
    expect(wrapper.findAll('line')).toHaveLength(0);
    expect(wrapper.find('.flat-render-host__body').exists()).toBe(true);
    await flushPromises();
    expect(wrapper.emitted('flight-done')).toHaveLength(2);
    wrapper.unmount();
  });

  it('draws the ship at its map point turned by the heading, without a new scene', async () => {
    const wrapper = mountHost();
    expect(wrapper.find('.flat-render-host__ship').exists()).toBe(false);

    await wrapper.setProps({ ship: { position: { x: 0.5, y: 0.5, z: 0 }, heading: Math.PI } });
    const ship = wrapper.get<HTMLElement>('.flat-render-host__ship');
    expect(ship.attributes('aria-hidden')).toBe('true');
    expect(ship.element.style.getPropertyValue('--flat-x')).toBe('50%');
    expect(ship.element.style.getPropertyValue('--flat-heading')).toBe(`${Math.PI}rad`);
    await flushPromises();
    expect(wrapper.emitted('flight-done')).toHaveLength(1);
    wrapper.unmount();
  });
});
