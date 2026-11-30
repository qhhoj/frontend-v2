<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, useId, watch } from 'vue';
import AppButton from '@/components/ui/AppButton.vue';
import Modal from '@/components/ui/Modal.vue';
import type { ModalSize } from '@/components/ui/Modal.vue';

/**
 * One confirm step for the destructive or irreversible choices, in a `Modal`.
 * `confirm` only says the user chose it: the consumer closes the dialog (set `visible` false) once its request is done.
 * The cancel button says "Hủy" (`common.cancel`) and a `neutral` confirm "Xác nhận" (`common.confirm`). A `danger` confirm names
 * verb + object ("Xóa thẻ", "Gỡ liên kết Polygon", "Cấm bitcoder"): pass `confirmLabel`, never a bare "Xóa" or "OK" (the bare
 * `common.delete` is only the fallback). Pass `cancelLabel` only for an action with a name of its own ("Rời trang").
 * Busy blocks Cancel, Escape and the close button, and a second confirm, until the consumer clears it.
 * `canConfirm` is false while a required input in the body (a code, a password) is still empty: the confirm button turns
 * `aria-disabled` (focus is kept) and neither it nor Enter confirms.
 * The body is a `<form>` and the confirm button (in the footer, outside it) submits it by id, so Enter in an input and a click
 * each emit once. Focus returns to the element that opened it (`Modal` restores it when the dialog closes).
 * `returnFocusTo` names where focus lands when the dialog closes after a confirm (not after Cancel, Escape or the close button):
 * pass it when the opener row disappears with the confirmed action, so `Modal` has nothing to return focus to.
 * The body is `body` or the default slot; `errorText` (or the `error` slot, for a richer line) shows a failed confirm inside the dialog.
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
    errorText?: string | null;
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
    errorText: undefined,
  },
);
const visible = defineModel<boolean>('visible', { required: true });
const emit = defineEmits<{ confirm: [] }>();
const bodyId = useId();
const reasonId = useId();
const showReason = computed(() => !props.canConfirm && !!props.blockedReason);
const cannotConfirm = computed(() => props.busy || !props.canConfirm);

let isConfirmed = false;

/** The user closing the dialog without a confirm (Cancel, Escape, the close button) cancels the pending focus return. */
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
</script>

<template>
  <Modal
    :visible="visible"
    :title="title"
    :size="size"
    :closable="!busy"
    :aria-describedby="bodyId"
    @update:visible="dismiss"
  >
    <form :id="bodyId" class="flex flex-col gap-3" @submit.prevent="confirm">
      <p v-if="body" class="text-muted">{{ body }}</p>
      <slot />
      <slot name="error" />
      <p v-if="errorText" role="alert" class="text-sm text-negative">{{ errorText }}</p>
      <p v-if="showReason" :id="reasonId" class="m-0 text-sm text-muted">{{ blockedReason }}</p>
    </form>
    <template #footer>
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
    </template>
  </Modal>
</template>
