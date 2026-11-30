<!-- eslint-disable vue/multi-word-component-names -- the kit names primitives by role (docs/design-language.md). -->
<script setup lang="ts">
import { ref, shallowRef, useTemplateRef, watch } from 'vue';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/shadcn/popover';

/**
 * The one popover: shadcn-vue's Popover (Reka UI), behaving like `Modal`, opening with the menu-dropdown recipe. It opens from
 * `toggle($event)` of its opener (no trigger component: the opener is the anchor); focus moves to its first control (else the
 * popover itself) and Tab stays inside. Escape closes it and focus returns to the opener; so does `hide()`, for a popover closed
 * from one of its own buttons, unless the action sent focus somewhere else (a link that navigates, a field it opens). An outside
 * click closes it and leaves focus where it was clicked; a click on the opener only toggles. Name it with `label`, or
 * `labelledby` (the id of a title inside). `show` and `hide` fire on open and close.
 */
const props = defineProps<{ label?: string; labelledby?: string }>();
const emit = defineEmits<{ show: []; hide: [] }>();

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const isOpen = ref(false);
const opener = shallowRef<HTMLElement | null>(null);
const body = useTemplateRef<HTMLElement>('body');
let interactedOutside = false;

function toggle(event: Event) {
  opener.value = event.currentTarget as HTMLElement | null;
  interactedOutside = false;
  isOpen.value = !isOpen.value;
}

const bodyOf = () => body.value ?? undefined;
const focusablesOf = () =>
  Array.from(bodyOf()?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
    (element) => element.getAttribute('aria-disabled') !== 'true',
  );

/** `preventScroll`: the popover is already beside its opener, the page must not jump to it. */
function onOpenAutoFocus(event: Event) {
  event.preventDefault();
  (focusablesOf()[0] ?? bodyOf())?.focus({ preventScroll: true });
}

function isFocusLost() {
  const active = document.activeElement;
  return !active || active === document.body || Boolean(bodyOf()?.contains(active));
}

function returnFocus() {
  if (opener.value?.isConnected) opener.value.focus();
}

/** Reka hands focus back to its trigger, which this popover does not have: the opener takes it unless the user clicked elsewhere. */
function onCloseAutoFocus(event: Event) {
  event.preventDefault();
  if (!interactedOutside && isFocusLost()) returnFocus();
}

function hide() {
  const returnsFocus = isFocusLost();
  isOpen.value = false;
  if (returnsFocus) returnFocus();
}

function onInteractOutside(event: Event) {
  if (opener.value?.contains(event.target as Node)) event.preventDefault();
  else interactedOutside = true;
}

/** Tab stays inside: it wraps from the last control to the first and back. */
function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Tab') return;
  const controls = focusablesOf();
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (!first || !last) return event.preventDefault();
  const active = document.activeElement;
  if (event.shiftKey && (active === first || active === bodyOf())) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

watch(isOpen, (open) => (open ? emit('show') : emit('hide')));

defineExpose({ toggle, hide });
</script>

<template>
  <Popover v-model:open="isOpen">
    <PopoverAnchor :reference="opener ?? undefined" as-child><span hidden /></PopoverAnchor>
    <PopoverContent
      align="start"
      :collision-padding="8"
      :aria-label="props.label"
      :aria-labelledby="props.labelledby"
      class="w-auto"
      @open-auto-focus="onOpenAutoFocus"
      @close-auto-focus="onCloseAutoFocus"
      @interact-outside="onInteractOutside"
      @keydown="onKeydown"
    >
      <div ref="body" tabindex="-1" class="outline-none"><slot /></div>
    </PopoverContent>
  </Popover>
</template>
