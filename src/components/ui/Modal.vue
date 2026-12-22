<!-- eslint-disable vue/multi-word-component-names -- the kit names primitives by role. -->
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
 * The one dialog. On open, focus goes to the first field or footer button, never to the close
 * button.
 */
defineOptions({ inheritAttrs: false });
const props = withDefaults(
  defineProps<{
    title?: string;
    /** Without it the dialog keeps its default width; `lg` fills the screen on a phone. */
    size?: ModalSize;
    /** False hides the close button and ignores Escape and outside clicks, for a busy step. */
    closable?: boolean;
    /** Lets an outside click close the dialog. */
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
