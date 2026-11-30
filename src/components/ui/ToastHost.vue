<script setup lang="ts">
import { CircleAlert, CircleCheck, Info, X } from 'lucide-vue-next';
import { translate } from '@/i18n';
import AppButton from './AppButton.vue';
import IconButton from './IconButton.vue';
import { dismissToast, pauseToast, resumeToast, toasts } from './toasts';
import type { Toast } from './toasts';

/**
 * The toast stack, drawn in shadcn's Sonner look (popover surface, hairline, the card radius, a soft shadow). Not vue-sonner itself:
 * its store has no equivalent of the kit's rules here (at most three toasts, a failure is never the one pushed out and stays until
 * closed, a timer paused while hovered or focused, an undo that closes the toast, the offset above a save bar), and its toasts
 * are not an `ol` region the specs and the `useToast` API address. One polite region (a failure is an alert), bottom right, bottom centre on phones.
 * Texts come from the global `translate`: the host outlives the component that mounted it.
 */
const ICONS = { success: CircleCheck, danger: CircleAlert, info: Info } as const;
const ICON_TONES = {
  success: 'text-positive',
  danger: 'text-destructive',
  info: 'text-info',
} as const;

function undo(toast: Toast) {
  dismissToast(toast.id);
  toast.undo?.();
}
</script>

<template>
  <div
    data-testid="toasts"
    role="status"
    aria-live="polite"
    :aria-label="translate('common.toast.region')"
    class="pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-toast flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6"
  >
    <!-- transitions.dev 22: a toast is `.t-toast.is-open`; it enters from the closed look on the open clock and leaves back to it on the close clock. -->
    <TransitionGroup
      tag="ol"
      class="m-0 flex w-full max-w-sm list-none flex-col gap-2 p-0"
      enter-from-class="t-toast-from"
      leave-active-class="t-toast-out"
      leave-to-class="t-toast-from"
    >
      <li
        v-for="toast in toasts"
        :key="toast.id"
        :role="toast.tone === 'danger' ? 'alert' : undefined"
        class="t-toast is-open pointer-events-auto flex items-start gap-2.5 rounded-card border border-border bg-popover py-2 pr-2 pl-3 text-sm text-popover-foreground shadow-float"
        @mouseenter="pauseToast(toast.id)"
        @mouseleave="resumeToast(toast.id)"
        @focusin="pauseToast(toast.id)"
        @focusout="resumeToast(toast.id)"
      >
        <component
          :is="ICONS[toast.tone]"
          aria-hidden="true"
          class="mt-2 size-4 shrink-0"
          :class="ICON_TONES[toast.tone]"
        />
        <p class="m-0 min-w-0 flex-1 py-1.5">{{ toast.text }}</p>
        <AppButton v-if="toast.undo" tone="ghost" size="sm" @click="undo(toast)">
          {{ toast.undoLabel ?? translate('common.undo') }}
        </AppButton>
        <IconButton
          size="sm"
          :label="translate('common.toast.close')"
          @click="dismissToast(toast.id)"
        >
          <X aria-hidden="true" />
        </IconButton>
      </li>
    </TransitionGroup>
  </div>
</template>

<style>
/*
 * Toasts stand above a save bar that is on screen (a page bar, or a drawer footer) so its buttons stay
 * clickable. An idle page bar is not rendered, so nothing is raised for it.
 */
body:has([data-save-bar='page'], [data-save-bar='footer']) [data-testid='toasts'] {
  bottom: 5.5rem;
}
</style>
