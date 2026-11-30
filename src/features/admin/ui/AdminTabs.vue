<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { RouteLocationRaw } from 'vue-router';
import { useRoute } from 'vue-router';
import Tabs from '@/components/ui/Tabs.vue';
import type { TabItem } from '@/components/ui/Tabs.vue';
import type { TabsVariant } from '@/components/ui/Tabs.classes';

/** A `Tabs` item with its label as an i18n key and a required link: `count`, `countLabel`, `countTone`, `dirty`, `alertLabel`, `icon` and the rest of `TabItem` pass through. */
export type AdminTab = Omit<TabItem, 'label' | 'to'> & { labelKey: string; to: RouteLocationRaw };

/**
 * Underlined tabs that switch a page's sections: by route (`key` is the route name, the default `current`) or by query.
 * `Tabs` in its underline look, with the "⋯" menu for tabs out of view. `variant` and `overflow` pass through to `Tabs`.
 */
const props = defineProps<{
  tabs: AdminTab[];
  label: string;
  current?: string;
  sticky?: boolean;
  variant?: TabsVariant;
  overflow?: 'scroll' | 'menu';
}>();
const route = useRoute();
const { t } = useI18n();
const currentKey = computed(() => props.current ?? String(route.name));
const items = computed(() =>
  props.tabs.map(({ labelKey, ...tab }) => ({ ...tab, label: t(labelKey) })),
);
</script>

<template>
  <Tabs
    :items="items"
    :label="label"
    :model-value="currentKey"
    :variant="variant ?? 'underline'"
    :overflow="overflow"
    :sticky="sticky"
    :more-label="t('admin.shell.moreTabs')"
    more-testid="admin-tabs-more"
  />
</template>
