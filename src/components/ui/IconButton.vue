<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';
import AppButton from './AppButton.vue';
import AttachedTooltip from './AttachedTooltip.vue';
import type { ButtonSize, ButtonTone } from './button-classes';

/**
 * A square, icon-only AppButton. `label` names it for assistive tech (`aria-label`) and shows as a tooltip (`AttachedTooltip`, so the button stays the component's root element) on hover and keyboard
 * focus (not on touch; the native `title` is gone, so there is one hint, not two); the icon goes in the slot.
 * An icon without its own `size-*` class is drawn at the icon scale (docs/design-language.md): 16 px, 20 px in `lg`.
 */
withDefaults(
  defineProps<{
    label: string;
    tone?: ButtonTone;
    size?: ButtonSize;
    to?: RouteLocationRaw;
    href?: string;
    type?: 'button' | 'submit' | 'reset';
    loading?: boolean;
    disabled?: boolean;
    pressed?: boolean;
    disabledReason?: string;
  }>(),
  {
    tone: 'ghost',
    size: 'md',
    to: undefined,
    href: undefined,
    type: 'button',
    pressed: undefined,
    disabledReason: undefined,
  },
);
const ICON_SIZES: Record<ButtonSize, string> = {
  sm: '[&_svg:not([class*=size-])]:size-4',
  md: '[&_svg:not([class*=size-])]:size-4',
  lg: '[&_svg:not([class*=size-])]:size-5',
};
</script>

<template>
  <AppButton
    :tone="tone"
    :size="size"
    :to="to"
    :href="href"
    :type="type"
    :loading="loading"
    :disabled="disabled"
    :pressed="pressed"
    :disabled-reason="disabledReason"
    :class="['relative', ICON_SIZES[size]]"
    :aria-label="label"
    icon-only
  >
    <template #icon><slot /></template>
    <AttachedTooltip :label="label" />
  </AppButton>
</template>
