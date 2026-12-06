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
        :disabled="option.locked"
        @change="handleChange(option.id)"
      />
      <span>{{ option.name }}</span>
    </label>
  </fieldset>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { detectCapabilities, RenderMode, RenderPreference } from '@modules/renderer';

import { useSpaceContext } from '../composables';
import { useRenderPreferenceStore } from '../scene';

/**
 * Переключатель «Режим сцены» в верхней панели HUD (макет 1:41): Авто / 3D / Lite / 2D.
 * Без WebGL 3D и Lite неактивны с пометкой (9.D3 «нет WebGL»); выбор применяется сразу.
 */
const { texts } = useSpaceContext();
const render = useRenderPreferenceStore();

/** WebGL проверяется один раз: без него экраны всё равно возьмут 2D. */
const webgl = detectCapabilities().webgl;

const labels = computed(() => ({ legend: texts.sceneMode }));

const options = computed(() =>
  Object.values(RenderPreference).map((preference) => {
    const locked = !webgl && checkWebglMode(preference);
    const option = texts.graphics.options[preference];
    const selected = render.preference === preference;
    return {
      id: preference,
      name: option.name,
      hint: locked ? texts.graphics.unavailable : option.hint,
      selected,
      locked,
      classes: [
        'hud-mode-switch__option',
        {
          'hud-mode-switch__option--selected': selected,
          'hud-mode-switch__option--locked': locked,
        },
      ],
    };
  }),
);

function checkWebglMode(preference: RenderPreference): boolean {
  return preference === RenderMode.FULL || preference === RenderMode.LITE;
}

function handleChange(preference: RenderPreference): void {
  render.select(preference);
}
</script>

<style scoped src="./HudModeSwitch.css" />
