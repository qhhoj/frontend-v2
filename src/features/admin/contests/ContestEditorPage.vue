<script setup lang="ts">
import { formatLabel } from '@/lib/contest-format';
import { ArrowUpRight, Copy, Trash2, Users } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { loadErrorOf } from '@/api/load-error';
import QueryState from '@/components/QueryState.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import { formatNumber } from '@/lib/format';
import { useLocaleStore } from '@/stores/locale.store';
import { usePermissions } from '@/stores/use-permissions';
import AdminBit from '../shell/AdminBit.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Chip from '@/components/ui/Chip.vue';
import type { MenuEntry } from '@/components/ui/Menu.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import { navCrumbsOf } from '../shell/admin-nav';
import AdminTabs from '../ui/AdminTabs.vue';
import { routeTabs } from '../ui/admin-tabs';
import { isNotFound } from '../ui/admin-errors';
import { CARD, buttonClass } from '../ui/controls';
import { useEditableContestQuery } from './contest-editing.queries';
import { CONTEST_TABS, contestTabComponent, contestTabCount, contestTabOf } from './contest-tabs';
import ContestPhaseChip from './list/ContestPhaseChip.vue';
import ContestWindowText from './list/ContestWindowText.vue';
import ContestCloneDialog from './lifecycle/ContestCloneDialog.vue';
import ContestDeleteDialog from './lifecycle/ContestDeleteDialog.vue';
import { deleteBlockedBy } from './lifecycle/contest-delete';

/** One contest's editor: a header with its phase, format, window and size, sticky section tabs, then the open tab. */
const route = useRoute();
const locale = useLocaleStore();
const key = computed(() => String(route.params.key));
const { data: contest, error, isPending, refetch } = useEditableContestQuery(key);
const isMissing = computed(() => isNotFound(loadErrorOf({ data: contest, error })));
const isEditable = computed(() =>
  Boolean(contest.value?.viewer.canEdit && contest.value.settings !== null),
);
const tabComponent = computed(() => {
  const tab = contestTabOf(route.name);
  return tab ? contestTabComponent(tab) : null;
});
const tabs = computed(() => {
  const loaded = contest.value;
  if (!loaded) return [];
  return routeTabs(CONTEST_TABS, { key: loaded.key }).map((tab, index) => ({
    ...tab,
    count: contestTabCount(CONTEST_TABS[index]!.id, loaded),
  }));
});
const LIST = { name: 'admin-contests' } as const;

/** The header's "⋯ Thêm": Nhân bản… and Xóa…, the same dialogs as the list's row menu and the Actions tab. */
const router = useRouter();
const { t } = useI18n();
const { can } = usePermissions();
const isCloneOpen = ref(false);
const isDeleteOpen = ref(false);
const deleteBlock = computed(() => deleteBlockedBy(contest.value?.settings?.isVisible));
const crumbs = computed(() => [...navCrumbsOf(route.path, t), { label: key.value, mono: true }]);
const overflow = computed<MenuEntry[]>(() => {
  if (!isEditable.value) return [];
  const items: MenuEntry[] = [];
  if (can('judge.clone_contest')) {
    items.push({
      label: t('admin.ui.row.clone'),
      icon: Copy,
      run: () => (isCloneOpen.value = true),
    });
  }
  items.push({
    label: t('admin.ui.row.remove'),
    icon: Trash2,
    danger: true,
    disabled: Boolean(deleteBlock.value),
    hint: deleteBlock.value || undefined,
    run: () => (isDeleteOpen.value = true),
  });
  return items;
});
</script>

<template>
  <QueryState :loading="isPending" :error="isMissing ? null : error" @retry="refetch()">
    <template #skeleton>
      <div class="flex flex-col gap-4">
        <SkeletonBlock
          data-skeleton-region="contest-editor-header"
          class="h-[11.5rem] w-full sm:h-[4.75rem]"
        />
        <SkeletonBlock data-skeleton-region="contest-editor-body" class="h-64 w-full" />
      </div>
    </template>
    <div v-if="isMissing" :class="[CARD, 'flex flex-col items-start gap-3 p-6']">
      <p class="m-0 font-semibold">{{ $t('admin.contests.notFound', { key }) }}</p>
      <RouterLink :to="LIST" :class="buttonClass('secondary')">
        {{ $t('admin.contests.backToList') }}
      </RouterLink>
    </div>
    <div v-else-if="contest" class="flex flex-col gap-4">
      <PageHeader
        :crumbs="crumbs"
        :back="{ to: LIST, label: $t('admin.contests.backToList') }"
        :title="contest.name"
        :overflow="overflow"
      >
        <template #meta>
          <ContestPhaseChip :phase="contest.phase" />
          <Chip>{{ formatLabel(contest.formatName) }}</Chip>
          <ContestWindowText :start-time="contest.startTime" :end-time="contest.endTime" />
          <span class="inline-flex items-center gap-1 whitespace-nowrap">
            <Users aria-hidden="true" class="size-3.5" :stroke-width="1.75" />
            {{
              $t('admin.contests.participantCount', {
                count: formatNumber(contest.userCount, locale.locale),
              })
            }}
          </span>
        </template>
        <template #actions>
          <AppButton :to="{ name: 'contest', params: { key: contest.key } }">
            {{ $t('admin.contests.view') }}
            <template #icon><ArrowUpRight aria-hidden="true" class="size-4" /></template>
          </AppButton>
        </template>
      </PageHeader>
      <div v-if="!isEditable" :class="[CARD, 'flex flex-wrap items-center gap-3 p-5']">
        <AdminBit placement="forbidden" />
        <p class="m-0">{{ $t('admin.contests.cannotEdit', { key: contest.key }) }}</p>
      </div>
      <template v-else>
        <AdminTabs :tabs="tabs" :label="$t('admin.contests.tabsLabel')" sticky />
        <component :is="tabComponent" v-if="tabComponent" :key="contest.key" :contest="contest" />
        <ContestCloneDialog v-model:visible="isCloneOpen" :source="contest" />
        <ContestDeleteDialog
          v-model:visible="isDeleteOpen"
          :contest-key="contest.key"
          @deleted="router.push(LIST)"
        />
      </template>
    </div>
  </QueryState>
</template>
