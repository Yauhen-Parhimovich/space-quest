<template>
  <dialog
    ref="dialog"
    class="app-dialog"
    :aria-labelledby="titleId"
    :aria-describedby="describedBy"
    @close="handleClose"
    @click="handleBackdropClick"
  >
    <div class="app-dialog__surface">
      <header class="app-dialog__header">
        <h2 :id="titleId" class="dq-title">{{ title }}</h2>
        <app-button
          :variant="ButtonVariant.QUIET"
          :size="ButtonSize.SM"
          icon-only
          :aria-label="closeLabel"
          @click="close"
        >
          <span aria-hidden="true">✕</span>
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

import { ButtonSize, ButtonVariant } from '@shared/ui/model';

import AppButton from '../AppButton/AppButton.vue';

/**
 * Modal dialog on the native `<dialog>`: focus trap, Esc, top layer and focus return come from
 * the browser. A click on the backdrop closes it too.
 */
const {
  title,
  description,
  closeLabel = 'Закрыть',
} = defineProps<{
  title: string;
  description?: string;
  closeLabel?: string;
}>();

const slots = defineSlots<{ default(): unknown; footer?(): unknown }>();

const open = defineModel<boolean>('open', { default: false });

const dialog = useTemplateRef<HTMLDialogElement>('dialog');
const baseId = useId();
const titleId = `${baseId}-title`;
const descriptionId = `${baseId}-description`;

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

watch(open, syncDialog);

onMounted(() => syncDialog(open.value));
</script>

<style scoped>
.app-dialog {
  width: min(560px, calc(100vw - 2 * var(--dq-space-4)));
  max-height: calc(100dvh - 2 * var(--dq-space-8));
  padding: 0;
  margin: auto;
  overscroll-behavior: contain;
  color: var(--dq-color-text-base);
  background: var(--dq-color-surface-elevated);
  border: 1px solid var(--dq-color-line-base);
  border-radius: var(--dq-radius-xl);
  box-shadow: var(--dq-shadow-lg);
}

.app-dialog::backdrop {
  background: color-mix(in srgb, var(--dq-color-bg-deep) 80%, transparent);
}

.app-dialog__surface {
  display: flex;
  flex-direction: column;
  gap: var(--dq-space-4);
  padding: var(--dq-space-6);
}

.app-dialog__header {
  display: flex;
  gap: var(--dq-space-4);
  align-items: start;
  justify-content: space-between;
}

.app-dialog__description {
  color: var(--dq-color-text-muted);
}

.app-dialog__footer {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-3);
  justify-content: flex-end;
}
</style>
