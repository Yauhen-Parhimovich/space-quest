import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, shallowRef } from 'vue';

import { DialogPlacement } from '@shared/ui/model';

import AppDialog from './AppDialog.vue';

const DialogHost = defineComponent({
  components: { AppDialog },
  setup() {
    const open = shallowRef(false);
    return { open };
  },
  template: `
    <app-dialog v-model:open="open" title="Contact" description="Pick a channel" close-label="Close">
      <p>Body</p>
    </app-dialog>
  `,
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('AppDialog', () => {
  it('labels the dialog by its title and description', () => {
    const dialog = mount(DialogHost, { attachTo: document.body }).get('dialog');
    const title = dialog.get('h2');
    expect(dialog.attributes('aria-labelledby')).toBe(title.attributes('id'));
    expect(dialog.attributes('aria-describedby')).toBe(dialog.get('p').attributes('id'));
  });

  it('shows an eyebrow and moves the initial focus to the title on demand', () => {
    const wrapper = mount(AppDialog, {
      props: { title: 'Welcome', eyebrow: 'First visit', focusTitle: true },
    });

    expect(wrapper.get('.app-dialog__eyebrow').text()).toBe('First visit');
    expect(wrapper.get('h2').attributes()).toHaveProperty('autofocus');
  });

  it('opens and closes with the model', async () => {
    const wrapper = mount(DialogHost, { attachTo: document.body });
    const element = wrapper.get('dialog').element;
    expect(element).toBeInstanceOf(HTMLDialogElement);
    expect(element.hasAttribute('open')).toBe(false);

    wrapper.vm.open = true;
    await wrapper.vm.$nextTick();
    expect(element.hasAttribute('open')).toBe(true);

    await wrapper.get('button[aria-label="Close"]').trigger('click');
    expect(wrapper.vm.open).toBe(false);
    expect(element.hasAttribute('open')).toBe(false);
  });

  it('closes on a backdrop click but not on content clicks', async () => {
    const wrapper = mount(DialogHost, { attachTo: document.body });
    wrapper.vm.open = true;
    await wrapper.vm.$nextTick();

    await wrapper.get('.app-dialog__body').trigger('click');
    expect(wrapper.vm.open).toBe(true);

    await wrapper.get('dialog').trigger('click');
    expect(wrapper.vm.open).toBe(false);
  });

  it.each([
    { placement: DialogPlacement.BOTTOM, distance: 80, closes: true },
    { placement: DialogPlacement.BOTTOM, distance: 20, closes: false },
    { placement: DialogPlacement.CENTER, distance: 80, closes: false },
  ])(
    'swipe down by $distance px on a $placement dialog: closes = $closes',
    async ({ placement, distance, closes }) => {
      const wrapper = mount(AppDialog, {
        props: { title: 'More', open: true, placement },
        attachTo: document.body,
      });
      const header = wrapper.get('header');

      await header.trigger('touchstart', { touches: [{ clientY: 100 }] });
      await header.trigger('touchend', { changedTouches: [{ clientY: 100 + distance }] });

      expect(wrapper.emitted('update:open') !== undefined).toBe(closes);
    },
  );
});
