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
 * One confirm step for the destructive or irreversible choices: shadcn-vue's AlertDialog (role `alertdialog`, opened with the
 * modal recipe). An outside click never closes it; Escape does, unless busy. There is no close button: Cancel is the way out.
 * `confirm` only says the user chose it: the consumer closes the dialog (set `visible` false) once its request is done.
 * The cancel button says "Hủy" (`common.cancel`) and a `neutral` confirm "Xác nhận" (`common.confirm`). A `danger` confirm names
 * verb + object ("Xóa thẻ", "Gỡ liên kết Polygon", "Cấm bitcoder"): pass `confirmLabel`, never a bare "Xóa" or "OK" (the bare
 * `common.delete` is only the fallback). Pass `cancelLabel` only for an action with a name of its own ("Rời trang").
 * Busy blocks Cancel and Escape, and a second confirm, until the consumer clears it.
 * `canConfirm` is false while a required input in the body (a code, a password) is still empty: the confirm button turns
 * `aria-disabled` (focus is kept) and neither it nor Enter confirms.
 * The body is a `<form>` and the confirm button (in the footer, outside it) submits it by id, so Enter in an input and a click
 * each emit once. Focus starts on the first field of the body (else Cancel) and returns to the element that opened it when the dialog hides.
 * `returnFocusTo` names where focus lands when the dialog closes after a confirm (not after Cancel, Escape or the close button):
 * pass it when the opener row disappears with the confirmed action, so there is nothing to return focus to.
 * The body is `body` or the default slot. `error` is the text of a failed confirm; the `error` slot takes one that needs more than a line.
 * `size` (sm 480, md 640, lg 760 px; lg is full screen on a phone) widens the dialog past the default 448 px, for a body with a form.
 * `blockedReason` says under the body why the confirm is blocked while `canConfirm` is false ("Nhập đúng mã để xác nhận").
 * A `<button>` in the body needs `type="button"`, or it submits the form and confirms.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    body?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    tone?: 'neutral' | 'danger';
    busy?: boolean;
    size?: ModalSize;
    blockedReason?: string;
    canConfirm?: boolean;
    returnFocusTo?: () => HTMLElement | null | undefined;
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

/** The consumer closes (or unmounts) the dialog once the confirmed request is done: focus then goes to the named target. */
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
