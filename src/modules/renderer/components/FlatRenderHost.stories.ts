import type { Meta, StoryObj } from '@storybook/vue3-vite';

import {
  createCameraRequest,
  createGalaxyScene,
  createSectorScene,
} from '@modules/renderer/testing';

import { QualityPreset } from '../model';
import FlatRenderHost from './FlatRenderHost.vue';

const meta = {
  title: 'Renderer/Flat Render Host',
  component: FlatRenderHost,
  args: {
    scene: createGalaxyScene(),
    label: 'Карта галактики',
    camera: createCameraRequest(),
    quality: QualityPreset.MEDIUM,
    reducedMotion: false,
  },
} satisfies Meta<typeof FlatRenderHost>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Карта галактики: маршрут между системами, стрелки и Home/End переводят фокус. */
export const Galaxy: Story = {};

/** Обзор сектора: миссии вокруг планеты, цель камеры выделена кольцом. */
export const Sector: Story = {
  args: {
    scene: createSectorScene(),
    label: 'Обзор сектора',
    camera: createCameraRequest('mission-2'),
  },
};
