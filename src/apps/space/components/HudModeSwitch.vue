<template>
  <fieldset class="hud-mode-switch">
    <legend class="dq-visually-hidden">{{ labels.legend }}</legend>
    <label v-for="option in options" :key="option.id" :class="option.classes" :title="option.hint">
      <input
        class="dq-visually-hidden"
        type="radio"
        name="hud-scene-mode"
        :value="option.id"
        :checked="option.selected"
        @change="handleChange(option.id)"
      />
      <span>{{ option.name }}</span>
    </label>
  </fieldset>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { RenderPreference } from '@modules/renderer';

import { useSpaceContext } from '../composables';
import { useRenderPreferenceStore } from '../scene';

/**
 * Переключатель «Режим сцены» в верхней панели HUD (макет 1:41): Авто / Полный / Lite / 2D.
 * Все режимы доступны всегда: сцены рисуются без WebGL (после 9.R12), поэтому Полный и Lite без него
 * не блокируются; выбор применяется сразу.
 */
const { texts } = useSpaceContext();
const render = useRenderPreferenceStore();

const labels = computed(() => ({ legend: texts.sceneMode }));

const options = computed(() =>
  Object.values(RenderPreference).map((preference) => {
    const option = texts.graphics.options[preference];
    const selected = render.preference === preference;
    return {
      id: preference,
      name: option.name,
      hint: option.hint,
      selected,
      classes: ['hud-mode-switch__option', { 'hud-mode-switch__option--selected': selected }],
    };
  }),
);

function handleChange(preference: RenderPreference): void {
  render.select(preference);
}
</script>

<style scoped src="./HudModeSwitch.css" />
