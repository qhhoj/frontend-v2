import { nextTick } from 'vue';
import type { Ref } from 'vue';

/** After a step inside the card is gone: its `h2` takes the focus, so a screen reader reads the heading. */
export async function focusCardHeading(card: Ref<{ $el: HTMLElement } | null>) {
  await nextTick();
  const heading = card.value?.$el.querySelector<HTMLElement>('h2');
  heading?.setAttribute('tabindex', '-1');
  heading?.focus();
}
