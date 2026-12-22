<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, useId, watch } from 'vue';
import AppButton from '@/components/ui/AppButton.vue';
import Notice from '@/components/ui/Notice.vue';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/shadcn/alert-dialog';
import { dialogWidthClass, focusFirstControl } from '@/components/ui/dialog-support';
import type { ModalSize } from '@/components/ui/dialog-support';
import { cn } from 'cn';

/**
 * One confirm step for a destructive or irreversible choice.
 * `confirm` only says that the user chose it: the caller closes the dialog after its request.
 * A `<button>` in the body needs `type="button"`, or it confirms.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    /** The text of the body; the default slot can hold more, such as inputs. */
    body?: string;
    /**
     * A `danger` confirm needs a verb and an object, because the fallback is only the bare word for
     * delete.
     */
    confirmLabel?: string;
    /** Only for a cancel action with a name of its own, such as leaving a page. */
    cancelLabel?: string;
    tone?: 'neutral' | 'danger';
    /** Blocks Cancel, Escape and a second confirm until the caller clears it. */
    busy?: boolean;
    size?: ModalSize;
    /** Shown under the body while `canConfirm` is false. */
    blockedReason?: string;
    /** False while a required input in the body is still empty. */
    canConfirm?: boolean;
    /** Where focus lands after a confirm, for an opener that disappears with the action. */
    returnFocusTo?: () => HTMLElement | null | undefined;
    /** The text of a failed confirm; the `error` slot takes one that needs more than a line. */
    error?: string | null;
  }>(),
  {
    body: undefined,
    confirmLabel: undefined,
    cancelLabel: undefined,
    tone: 'neutral',
    busy: false,
    size: undefined,
    blockedReason: undefined,
    canConfirm: true,
    returnFocusTo: undefined,
    error: undefined,
  },
);
const visible = defineModel<boolean>('visible', { required: true });
const emit = defineEmits<{ confirm: [] }>();
const bodyId = useId();
const reasonId = useId();
const showReason = computed(() => !props.canConfirm && !!props.blockedReason);
const cannotConfirm = computed(() => props.busy || !props.canConfirm);

let isConfirmed = false;

/** The user closing the dialog without a confirm (Cancel, Escape) cancels the pending focus return. */
function dismiss(next: boolean) {
  visible.value = next;
  if (!next) isConfirmed = false;
}
function cancel() {
  if (!props.busy) dismiss(false);
}
/** The form's submit (Enter, or the confirm button): the one place that emits. */
function confirm() {
  if (cannotConfirm.value) return;
  isConfirmed = true;
  emit('confirm');
}

/**
 * The consumer closes (or unmounts) the dialog once the confirmed request is done: focus then goes
 * to the named target.
 */
function returnFocus() {
  if (!isConfirmed) return;
  isConfirmed = false;
  void nextTick(() => props.returnFocusTo?.()?.focus());
}
watch(visible, (isOpen) => !isOpen && returnFocus(), { flush: 'post' });
onBeforeUnmount(returnFocus);
const panelClass = computed(() =>
  cn('flex max-h-[calc(100dvh-2rem)] flex-col', dialogWidthClass(props.size, true)),
);
/** The body text is the dialog's description; without it Reka's default description id would point at nothing. */
const describedBy = computed(() => (props.body ? {} : { 'aria-describedby': undefined }));
</script>

<template>
  <AlertDialog :open="visible" @update:open="dismiss">
    <AlertDialogContent
      :class="panelClass"
      v-bind="describedBy"
      @escape-key-down="busy && $event.preventDefault()"
      @open-auto-focus="focusFirstControl"
    >
      <AlertDialogHeader>
        <AlertDialogTitle class="text-base leading-6 font-semibold">{{ title }}</AlertDialogTitle>
      </AlertDialogHeader>
      <div data-dialog-body class="-m-1 min-h-0 flex-1 overflow-y-auto p-1">
        <form :id="bodyId" class="flex flex-col gap-3" @submit.prevent="confirm">
          <AlertDialogDescription v-if="body" as="p" class="text-muted-foreground">{{
            body
          }}</AlertDialogDescription>
          <slot />
          <slot name="error">
            <Notice v-if="error" tone="danger" inline>{{ error }}</Notice>
          </slot>
          <p v-if="showReason" :id="reasonId" class="m-0 text-sm text-muted-foreground">
            {{ blockedReason }}
          </p>
        </form>
      </div>
      <AlertDialogFooter data-dialog-footer>
        <AppButton :disabled="busy" @click="cancel">
          {{ cancelLabel ?? $t('common.cancel') }}
        </AppButton>
        <AppButton
          type="submit"
          :form="bodyId"
          :tone="tone === 'danger' ? 'danger' : 'primary'"
          :disabled="!canConfirm"
          :aria-describedby="showReason ? reasonId : undefined"
          :loading="busy"
        >
          {{ confirmLabel ?? $t(tone === 'danger' ? 'common.delete' : 'common.confirm') }}
        </AppButton>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
