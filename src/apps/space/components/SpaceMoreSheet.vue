<template>
  <app-dialog
    v-model:open="open"
    class="space-more-sheet"
    :title="labels.title"
    :close-label="labels.close"
    :placement="DialogPlacement.BOTTOM"
    @keydown="handleKeydown"
  >
    <ul class="space-more-sheet__list">
      <li v-for="item in items" :key="item.id">
        <router-link
          class="space-more-sheet__row"
          :to="item.href"
          :aria-current="item.ariaCurrent"
          @click="close"
        >
          <app-icon :name="item.icon" :size="22" />
          <span class="space-more-sheet__label">{{ item.label }}</span>
          <app-icon class="space-more-sheet__chevron" :name="IconName.CHEVRON" :size="18" />
        </router-link>
      </li>
    </ul>
    <div class="space-more-sheet__row">
      <app-icon :name="IconName.GRAPHICS" :size="22" />
      <span class="space-more-sheet__label" aria-hidden="true">{{ labels.graphics }}</span>
      <hud-mode-switch class="space-more-sheet__mode" />
    </div>
    <button
      class="space-more-sheet__row space-more-sheet__sound"
      type="button"
      :aria-pressed="sound.enabled"
      @click="handleSoundToggle"
    >
      <app-icon :name="IconName.SOUND" :size="22" />
      <span class="space-more-sheet__label">{{ labels.sound }}</span>
      <span class="space-more-sheet__state" aria-hidden="true">{{ soundState }}</span>
    </button>
  </app-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppDialog, AppIcon, DialogPlacement, IconName } from '@shared/ui';

import { useSoundStore } from '../audio';
import { useSpaceContext, useSpaceNav } from '../composables';
import { NAV_ROUTES } from '../model';
import HudModeSwitch from './HudModeSwitch.vue';

/**
 * Лист «Ещё» мобильного таб-бара (макет 10.D6): разделы, которым не хватило места, режим графики
 * и звук. Фокус и его возврат на кнопку ведёт `<dialog>`.
 */
const open = defineModel<boolean>('open', { default: false });

const { texts } = useSpaceContext();
const { currentNav } = useSpaceNav();
const sound = useSoundStore();

const labels = computed(() => ({
  title: texts.more.title,
  close: texts.more.close,
  graphics: texts.graphics.title,
  sound: texts.sound.toggle,
}));

const items = computed(() =>
  NAV_ROUTES.filter((route) => route.inMore).map(({ name, path, icon }) => ({
    id: name,
    label: texts.nav[name],
    href: path,
    icon,
    ariaCurrent: currentNav.value === name ? ('page' as const) : undefined,
  })),
);

const soundState = computed(() => (sound.enabled ? texts.sound.on : texts.sound.off));

function close(): void {
  open.value = false;
}

/** Экраны слушают клавиши на `window`: Esc в листе закрывает лист, а не уводит на карту. */
function handleKeydown(event: KeyboardEvent): void {
  event.stopPropagation();
}

function handleSoundToggle(): void {
  void sound.toggle();
}
</script>

<style scoped src="./SpaceMoreSheet.css" />
