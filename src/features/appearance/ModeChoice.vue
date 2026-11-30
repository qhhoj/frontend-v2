<script setup lang="ts">
import { computed } from 'vue';
import { useThemeChoice } from '@/features/shell/use-theme-choice';
import { translate } from '@/i18n';
import { AUTO_THEME, canonicalPreference, THEMES } from '@/theme/registry';
import type { ColorScheme } from '@/theme/registry';
import { useThemeStore } from '@/theme/theme.store';
import SegmentedChoice from './SegmentedChoice.vue';

type Mode = ColorScheme | 'auto';

const theme = useThemeStore();
const chooseTheme = useThemeChoice();

const modeOptions = computed(() =>
  (['light', 'dark', 'auto'] as const).map((mode) => ({
    value: mode,
    label: translate(`appearance.modeOption.${mode}`),
  })),
);

/** A theme id (legacy `light`/`dark` and the retired Glass ids included) is that theme's scheme; `auto` and anything unknown follow the device. */
const mode = computed<Mode>(
  () =>
    THEMES.find((entry) => entry.id === canonicalPreference(theme.preference))?.scheme ?? 'auto',
);

/** One of the three preferences: `auto`, or the theme of that scheme. */
const preferenceOf = (nextMode: Mode): string => {
  if (nextMode === 'auto') return AUTO_THEME;
  const chosen = THEMES.find((entry) => entry.scheme === nextMode);
  // Every scheme has a theme (registry), so this only guards a registry edit.
  if (!chosen) throw new Error(`No theme for mode ${nextMode}`);
  return chosen.id;
};
</script>

<template>
  <!-- Mode is the theme preference (siteTheme), not part of the personal look: picking it never turns the look on. -->
  <SegmentedChoice
    :label="$t('appearance.mode')"
    :options="modeOptions"
    :selected="mode"
    @pick="(nextMode) => void chooseTheme(preferenceOf(nextMode))"
  />
</template>
