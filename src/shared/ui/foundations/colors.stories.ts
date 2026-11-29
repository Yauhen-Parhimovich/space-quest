import './foundations.css';

import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { flattenTokens, tokens } from '@shared/tokens';

const meta = {
  title: 'Foundations/Colors',
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const groups = Object.entries(tokens.color).map(([group, tree]) => ({
  group,
  swatches: flattenTokens(tree, ['color', group]),
}));

export const Palette: Story = {
  render: () => ({
    setup() {
      return { groups };
    },
    template: `
      <div class="foundation">
        <section v-for="{ group, swatches } in groups" :key="group" class="foundation__group">
          <h2 class="dq-eyebrow">{{ group }}</h2>
          <div class="foundation__grid">
            <figure v-for="swatch in swatches" :key="swatch.name" class="foundation__swatch">
              <div class="foundation__chip" :style="{ background: 'var(' + swatch.name + ')' }" />
              <figcaption class="foundation__label">
                <code class="dq-mono">{{ swatch.name }}</code>
                <span class="dq-caption">{{ swatch.value }}</span>
              </figcaption>
            </figure>
          </div>
        </section>
      </div>
    `,
  }),
};
