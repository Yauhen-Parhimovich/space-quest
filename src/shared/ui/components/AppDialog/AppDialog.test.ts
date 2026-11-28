import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, shallowRef } from 'vue';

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
});
