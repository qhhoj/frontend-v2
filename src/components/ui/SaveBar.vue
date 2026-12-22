<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useSlots, useTemplateRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import { SITE_TIME_ZONE, formatClock } from '@/lib/format-date';
import { useBottomScrollPadding } from '@/lib/use-bottom-scroll-padding';
import AppButton from './AppButton.vue';
import { SAVED_NOTE_MS } from './SaveBar.props';
import SuccessCheck from './SuccessCheck.vue';
import TextSwap from './TextSwap.vue';
import type { SaveBarProps } from './SaveBar.props';

/**
 * The one save bar of a form. Put it inside the `<form>`, or pass the form's id as `form`.
 * A page bar with nothing to say is not rendered, unless `allowClean` is set.
 */
const props = withDefaults(defineProps<SaveBarProps>(), {
  pending: false,
  savedAt: null,
  allowClean: false,
  blockedReason: undefined,
  note: undefined,
  saveLabel: undefined,
  form: undefined,
  variant: 'page',
  timeZone: SITE_TIME_ZONE,
});
const emit = defineEmits<{ discard: [] }>();
const { t } = useI18n();

const isDirty = computed(() => props.dirtyCount > 0);
const cannotSave = computed(
  () => props.pending || !!props.blockedReason || (!props.allowClean && !isDirty.value),
);
const cannotDiscard = computed(() => props.pending || !isDirty.value);
const savedTime = useSavedNote(
  () => props.savedAt,
  () => props.timeZone,
);
const slots = useSlots();
const isIdle = computed(
  () =>
    !isDirty.value &&
    !props.pending &&
    !savedTime.value &&
    !props.blockedReason &&
    !props.note &&
    !slots.status,
);

const statusText = computed(() => {
  if (props.blockedReason) return props.blockedReason;
  if (isDirty.value) return t('form.saveBar.unsaved', props.dirtyCount);
  if (savedTime.value) return t('form.saveBar.savedAt', { time: savedTime.value });
  return props.allowClean || props.note ? '' : t('form.saveBar.clean');
});

/** The "saved at" note is showing: its tick draws (transitions.dev 10) and its text swaps in (04). */
const isSaved = computed(() => !isDirty.value && !props.blockedReason && Boolean(savedTime.value));
const isShown = computed(() => props.variant === 'footer' || props.allowClean || !isIdle.value);

const isDiscardAsked = ref(false);
/** One change is discarded at once; several are asked about first. */
function discard() {
  if (cannotDiscard.value) return;
  if (props.dirtyCount > 1) isDiscardAsked.value = true;
  else emit('discard');
}
function confirmDiscard() {
  isDiscardAsked.value = false;
  emit('discard');
}

/** "14:02" in `timeZone` for `SAVED_NOTE_MS` after each new `savedAt`, then null. */
function useSavedNote(savedAt: () => Date | string | null, timeZone: () => string) {
  const shown = ref<string | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** A zone the browser does not know (an old profile value) falls back to the site's. */
  const format = (at: Date | string) => {
    try {
      return formatClock(at, { timeZone: timeZone() });
    } catch {
      return formatClock(at, { timeZone: SITE_TIME_ZONE });
    }
  };
  watch(
    savedAt,
    (at) => {
      clearTimeout(timer);
      shown.value = at ? format(at) : null;
      if (at) timer = setTimeout(() => (shown.value = null), SAVED_NOTE_MS);
    },
    { immediate: true },
  );
  onBeforeUnmount(() => clearTimeout(timer));
  return shown;
}

const bar = useTemplateRef<HTMLElement>('bar');
useBottomScrollPadding(
  bar,
  () => props.variant !== 'footer',
  () => {
    keepFocusAbove();
  },
);
/**
 * A bar that hides while focus is inside it would drop focus to the page: hand it to the form's
 * first field instead.
 */
watch(
  isShown,
  (shown) => {
    if (!shown && bar.value?.contains(document.activeElement)) focusForm();
  },
  { flush: 'pre' },
);
function focusForm() {
  const form = props.form ? document.getElementById(props.form) : bar.value?.closest('form');
  const field = form?.querySelector<HTMLElement>('input:not([type=hidden]), select, textarea');
  if (field) field.focus();
  else if (form instanceof HTMLElement) {
    form.tabIndex = -1;
    form.focus();
  }
}

/**
 * A bar that just appeared may sit on the field being typed into: scroll that field above it (the
 * padding is set first).
 */
function keepFocusAbove() {
  const focused = document.activeElement;
  if (!(focused instanceof HTMLElement) || !bar.value || bar.value.contains(focused)) return;
  const barTop = bar.value.getBoundingClientRect().top;
  if (bar.value.offsetHeight > 0 && focused.getBoundingClientRect().bottom > barTop)
    focused.scrollIntoView({ block: 'nearest' });
}
</script>

<template>
  <Transition
    enter-active-class="motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out"
    leave-active-class="motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-in"
    enter-from-class="motion-safe:translate-y-full"
    leave-to-class="motion-safe:translate-y-full"
  >
    <div
      v-if="isShown"
      ref="bar"
      :data-variant="variant"
      :data-save-bar="variant"
      class="flex flex-wrap items-center gap-x-3 gap-y-2"
      :class="[
        variant === 'footer'
          ? 'flex-auto'
          : 'sticky bottom-0 z-savebar -mx-[var(--qa-gutter,1rem)] border-t border-border bg-card px-[var(--qa-gutter,1rem)] py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]',
      ]"
    >
      <p role="status" class="flex min-w-0 flex-1 basis-48 items-center gap-2 text-sm">
        <span
          v-if="isDirty || note"
          aria-hidden="true"
          class="size-2 shrink-0 rounded-full bg-primary"
        />
        <slot name="status">
          <span
            v-if="statusText"
            class="inline-flex items-center gap-1.5"
            :class="
              isSaved
                ? 'font-semibold text-positive'
                : isDirty
                  ? 'font-semibold'
                  : 'text-muted-foreground'
            "
          >
            <SuccessCheck v-if="isSaved" size="sm" />
            <TextSwap :text="statusText" />
          </span>
        </slot>
        <template v-if="note">
          <span v-if="statusText || slots.status" aria-hidden="true" class="text-muted-foreground"
            >·</span
          >
          <span class="font-semibold">{{ note }}</span>
        </template>
      </p>
      <div class="ml-auto flex flex-wrap items-center gap-2">
        <slot name="actions" />
        <AppButton v-if="!allowClean" tone="ghost" :disabled="cannotDiscard" @click="discard">
          {{ $t('form.saveBar.discard') }}
        </AppButton>
        <AppButton
          tone="primary"
          type="submit"
          :form="form"
          :disabled="cannotSave"
          :loading="pending"
        >
          {{ pending ? $t('form.saveBar.saving') : (saveLabel ?? $t('common.save')) }}
        </AppButton>
      </div>
      <ConfirmDialog
        v-model:visible="isDiscardAsked"
        :title="$t('form.saveBar.discardTitle', dirtyCount)"
        :body="$t('form.saveBar.discardBody')"
        :confirm-label="$t('form.saveBar.discard')"
        :cancel-label="$t('form.saveBar.keepEditing')"
        tone="danger"
        @confirm="confirmDiscard"
      />
    </div>
  </Transition>
</template>
