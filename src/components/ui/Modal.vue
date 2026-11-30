<!-- eslint-disable vue/multi-word-component-names -- the kit names primitives by role (docs/design-language.md). -->
<script setup lang="ts">
import { cn } from 'cn';
import { computed, useAttrs } from 'vue';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/shadcn/dialog';
import { dialogWidthClass, focusFirstControl } from './dialog-support';
import type { ModalSize } from './dialog-support';

export type { ModalSize };

/**
 * The one dialog: shadcn-vue's Dialog (Reka UI), modal, with a labelled close button and Escape to close, opening with the
 * transitions.dev modal recipe (theme/transitions/modal.css). Focus is trapped while it is open. On open, focus goes to the
 * first meaningful control (the first field in the body, else the first enabled footer button), never to the close button; the
 * close button and Escape give focus back to the element that opened it, unless the caller already moved it elsewhere.
 * `size` picks a width (sm 480, md 640, lg 760 px, never wider than the viewport minus 2 rem); `lg` fills the screen below
 * 640 px, sm and md stay a centred card; without it the dialog is 448 px at every width. A tall body scrolls under a fixed header
 * and footer. `closable` false hides the close button and ignores Escape and outside clicks (a busy step). An outside click
 * does not close the dialog unless `dismissable` (a quick-search palette).
 * Slots: default (body), `header` (in place of `title`), `footer`. Other attributes (`class`, `data-testid`, `aria-describedby`)
 * go to the dialog panel.
 */
defineOptions({ inheritAttrs: false });
const props = withDefaults(
  defineProps<{
    title?: string;
    size?: ModalSize;
    closable?: boolean;
    dismissable?: boolean;
  }>(),
  { title: undefined, size: undefined, closable: true, dismissable: false },
);
const visible = defineModel<boolean>('visible', { required: true });
const attrs = useAttrs();
const passed = computed(() => {
  const rest = { ...attrs };
  delete rest.class;
  return { 'aria-describedby': undefined, ...rest };
});
const panelClass = computed(() =>
  cn(
    'flex max-h-[calc(100dvh-2rem)] flex-col',
    dialogWidthClass(props.size),
    attrs.class as string,
  ),
);
const canDismiss = computed(() => props.closable && props.dismissable);
</script>

<template>
  <Dialog v-model:open="visible">
    <DialogContent
      v-bind="passed"
      :class="panelClass"
      :show-close-button="closable"
      :close-label="$t('common.close')"
      @escape-key-down="!closable && $event.preventDefault()"
      @interact-outside="!canDismiss && $event.preventDefault()"
      @open-auto-focus="focusFirstControl"
    >
      <DialogHeader v-if="title || $slots.header" :class="closable && 'pr-8'">
        <DialogTitle class="text-base leading-6 font-semibold">
          <slot name="header">{{ title }}</slot>
        </DialogTitle>
      </DialogHeader>
      <div data-dialog-body class="-m-1 min-h-0 flex-1 overflow-y-auto p-1"><slot /></div>
      <DialogFooter v-if="$slots.footer" data-dialog-footer><slot name="footer" /></DialogFooter>
    </DialogContent>
  </Dialog>
</template>
