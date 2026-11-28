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
        <AppTag v-for="tone in tones" :key="tone" :tone="tone">{{ tone }}</AppTag>
      </div>
    `,
  }),
};

export const StatusBadges: Story = {
  render: () => ({
    components: { AppStatusBadge },
    template: `
      <div class="story__row">
        <AppStatusBadge tone="success">Approved</AppStatusBadge>
        <AppStatusBadge tone="accent">Demo</AppStatusBadge>
        <AppStatusBadge>Synthetic</AppStatusBadge>
        <AppStatusBadge tone="planned">Planned</AppStatusBadge>
        <AppStatusBadge tone="danger">Unavailable</AppStatusBadge>
      </div>
    `,
  }),
};
