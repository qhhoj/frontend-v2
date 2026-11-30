<script setup lang="ts">
import { Ellipsis } from 'lucide-vue-next';
import { computed, ref, useSlots } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import AppButton from '@/components/ui/AppButton.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import type { MenuEntry } from '@/components/ui/Menu.vue';
import Popover from '@/components/ui/Popover.vue';
import { navCrumbsOf } from '../shell/admin-nav';
import type { AdminCrumb } from '../shell/admin-nav';

/**
 * Shim over `PageHeader` (new pages use it directly, with `overflow` items): the breadcrumb is led by the nav's crumbs,
 * and below `md` it becomes one back link: `back`, else the nearest crumb that links somewhere. One primary action per
 * page goes in `#actions` with the secondary ones; the `#overflow` slot (hand-built items, until its pages move to
 * `PageHeader overflow`) opens behind the same "⋯ Thêm" button. `#meta` sits under the title.
 * The rest of `PageHeader` passes through unchanged (`meta`, `overflow` items, `titleClass`, `#start`, `#above`, `#lead`,
 * `#tabs`), so a page can drop this shim without changing look; give either the `overflow` items or the `#overflow` slot, not both.
 */
const props = defineProps<{
  title: string;
  lead?: string;
  trail?: AdminCrumb[];
  back?: { to: AdminCrumb['to']; label: string };
  meta?: string[];
  /** `PageHeader`'s own menu items (the `#overflow` slot is the hand-built way). */
  overflow?: MenuEntry[];
  titleClass?: string;
}>();
defineSlots<{
  actions?: () => unknown;
  overflow?: (props: { close: () => void }) => unknown;
  meta?: () => unknown;
  start?: () => unknown;
  above?: () => unknown;
  lead?: () => unknown;
  tabs?: () => unknown;
}>();
const slots = useSlots();
const route = useRoute();
const { t } = useI18n();
const crumbs = computed(() => [...navCrumbsOf(route.path, t), ...(props.trail ?? [])]);
const backLink = computed(() => {
  const target = props.back ?? crumbs.value.filter((crumb) => crumb.to).at(-1);
  if (!target?.to) return null;
  return {
    to: target.to,
    label: target.label,
    ariaLabel: t('admin.shell.backTo', { label: target.label }),
  };
});

const overflowMenu = ref<InstanceType<typeof Popover>>();
const closeOverflow = () => overflowMenu.value?.hide();
</script>

<template>
  <PageHeader
    :title="title"
    :lead="lead"
    :crumbs="crumbs"
    :back="backLink"
    :meta="meta"
    :overflow="overflow"
    :title-class="titleClass"
  >
    <template v-if="slots.start" #start><slot name="start" /></template>
    <template v-if="slots.above" #above><slot name="above" /></template>
    <template v-if="slots.lead" #lead><slot name="lead" /></template>
    <template v-if="slots.tabs" #tabs><slot name="tabs" /></template>
    <template v-if="slots.meta" #meta><slot name="meta" /></template>
    <template v-if="slots.actions || slots.overflow" #actions>
      <template v-if="slots.overflow">
        <AppButton
          aria-haspopup="true"
          data-testid="page-header-overflow"
          @click="overflowMenu?.toggle($event)"
        >
          <template #icon><Ellipsis aria-hidden="true" class="size-4" /></template>
          {{ $t('admin.shell.more') }}
        </AppButton>
        <Popover ref="overflowMenu" :label="$t('admin.shell.more')">
          <div class="flex min-w-48 flex-col gap-1">
            <slot name="overflow" :close="closeOverflow" />
          </div>
        </Popover>
      </template>
      <slot name="actions" />
    </template>
  </PageHeader>
</template>
