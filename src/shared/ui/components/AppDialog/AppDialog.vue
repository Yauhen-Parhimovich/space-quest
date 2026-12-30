<template>
  <dialog
    ref="dialog"
    :class="classes"
    :aria-labelledby="titleId"
    :aria-describedby="describedBy"
    @close="handleClose"
    @click="handleBackdropClick"
  >
    <div class="app-dialog__surface">
      <header
        class="app-dialog__header"
        @touchstart.passive="handleTouchStart"
        @touchend.passive="handleTouchEnd"
      >
        <div class="app-dialog__heading">
          <p v-if="eyebrow" class="app-dialog__eyebrow">{{ eyebrow }}</p>
          <h2
            :id="titleId"
            class="dq-title app-dialog__title"
            :tabindex="titleTabindex"
            :autofocus="titleAutofocus"
          >
            {{ title }}
          </h2>
        </div>
        <app-button
          :variant="ButtonVariant.QUIET"
          :size="ButtonSize.SM"
          icon-only
          :aria-label="closeLabel"
          @click="close"
        >
          <app-icon :name="IconName.CLOSE" :size="20" />
        </app-button>
      </header>
      <p v-if="description" :id="descriptionId" class="dq-body-sm app-dialog__description">
        {{ description }}
      </p>
      <div class="app-dialog__body"><slot /></div>
      <footer v-if="slots.footer" class="app-dialog__footer"><slot name="footer" /></footer>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { computed, onMounted, useId, useTemplateRef, watch } from 'vue';

import { ButtonSize, ButtonVariant, DialogPlacement, IconName } from '@shared/ui/model';

import AppButton from '../AppButton/AppButton.vue';
import AppIcon from '../AppIcon/AppIcon.vue';
import { SWIPE_CLOSE_DISTANCE } from './AppDialog.constants.ts';
import type { AppDialogProps, AppDialogSlots } from './AppDialog.types.ts';

/**
 * Модальное окно на нативном `<dialog>`: focus trap, Esc, top layer и возврат фокуса дают
 * браузер. Клик по подложке тоже закрывает его.
 */
const {
  title,
  description,
  eyebrow,
  focusTitle = false,
  closeLabel = 'Закрыть',
  placement = DialogPlacement.CENTER,
} = defineProps<AppDialogProps>();

const slots = defineSlots<AppDialogSlots>();

const open = defineModel<boolean>('open', { default: false });

const dialog = useTemplateRef<HTMLDialogElement>('dialog');
const baseId = useId();
const titleId = `${baseId}-title`;
const descriptionId = `${baseId}-description`;

let touchStartY: number | undefined;

const classes = computed(() => ['app-dialog', `app-dialog--${placement}`]);
const titleTabindex = computed(() => (focusTitle ? -1 : undefined));
const titleAutofocus = computed(() => focusTitle || undefined);
const describedBy = computed(() => (description ? descriptionId : undefined));

function syncDialog(isOpen: boolean): void {
  const element = dialog.value;
  if (!element || element.open === isOpen) {
    return;
  }
  if (isOpen) {
    element.showModal();
  } else {
    element.close();
  }
}

function close(): void {
  open.value = false;
}

function handleClose(): void {
  open.value = false;
}

function handleBackdropClick(event: MouseEvent): void {
  if (event.target === dialog.value) {
    close();
  }
}

function handleTouchStart(event: TouchEvent): void {
  touchStartY = placement === DialogPlacement.BOTTOM ? event.touches[0]?.clientY : undefined;
}

function handleTouchEnd(event: TouchEvent): void {
  const endY = event.changedTouches[0]?.clientY;
  if (
    touchStartY !== undefined &&
    endY !== undefined &&
    endY - touchStartY > SWIPE_CLOSE_DISTANCE
  ) {
    close();
  }
  touchStartY = undefined;
}

watch(open, syncDialog);

onMounted(() => syncDialog(open.value));
</script>

<style scoped src="./AppDialog.css" />
