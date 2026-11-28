import '../stories.css';

import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { Tone } from '@shared/ui/model';

import AppStatusBadge from '../AppStatusBadge/AppStatusBadge.vue';
import AppTag from './AppTag.vue';

const meta = {
  title: 'Components/Tag & StatusBadge',
  component: AppTag,
} satisfies Meta<typeof AppTag>;

export default meta;

type Story = StoryObj<typeof meta>;

const tones = Object.values(Tone);

export const Tags: Story = {
  render: () => ({
    components: { AppTag },
    setup: () => ({ tones }),
    template: `
      <div class="story__row">
        <app-tag v-for="tone in tones" :key="tone" :tone="tone">{{ tone }}</app-tag>
      </div>
    `,
  }),
};

export const StatusBadges: Story = {
  render: () => ({
    components: { AppStatusBadge },
    template: `
      <div class="story__row">
        <app-status-badge tone="success">Approved</app-status-badge>
        <app-status-badge tone="accent">Demo</app-status-badge>
        <app-status-badge>Synthetic</app-status-badge>
        <app-status-badge tone="planned">Planned</app-status-badge>
        <app-status-badge tone="danger">Unavailable</app-status-badge>
      </div>
    `,
  }),
};
