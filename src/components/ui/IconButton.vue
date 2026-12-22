<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';
import AppButton from './AppButton.vue';
import AttachedTooltip from './AttachedTooltip.vue';
import type { ButtonSize, ButtonTone } from './button-classes';

/** A square, icon-only button. The icon goes in the slot. */
withDefaults(
  defineProps<{
    /** Names the button for assistive tech and shows as its tooltip. */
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
