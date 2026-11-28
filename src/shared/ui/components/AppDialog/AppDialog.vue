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

<style scoped src="./AppDialog.css"></style>
