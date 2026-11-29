import { defineMain } from '@storybook/vue3-vite/node';
import vue from '@vitejs/plugin-vue';
import { mergeConfig } from 'vite';

import { alias } from '../aliases.ts';
import { vueCompilerOptions } from '../vueCompiler.ts';

export default defineMain({
  framework: '@storybook/vue3-vite',
  stories: ['../src/**/*.stories.ts'],
  addons: ['@storybook/addon-a11y'],
  core: { disableTelemetry: true },
  viteFinal(config) {
    return mergeConfig(config, {
      plugins: [vue({ template: { compilerOptions: vueCompilerOptions } })],
      resolve: { alias },
    });
  },
});
