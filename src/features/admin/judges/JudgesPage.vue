<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import EmptyState from '@/components/EmptyState.vue';
import QueryState from '@/components/QueryState.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import type { Judge } from '@/api/types/judges-admin';
import AppButton from '@/components/ui/AppButton.vue';
import FilterBar from '@/components/ui/FilterBar.vue';
import Notice from '@/components/ui/Notice.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import { ADMIN_BIT_KINDS } from '../shell/admin-bit';
import { navCrumbsOf } from '../shell/admin-nav';
import { failureTextOf } from '../ui/admin-errors';
import JudgeActionDialogs from './JudgeActionDialogs.vue';
import JudgeDrawer from './JudgeDrawer.vue';
import JudgeAddDrawer from './JudgeAddDrawer.vue';
import JudgeKeyDialog from './JudgeKeyDialog.vue';
import JudgeQueueCard from './JudgeQueueCard.vue';
import JudgeStats from './JudgeStats.vue';
import JudgesTable from './JudgesTable.vue';
import type { JudgeAction, JudgeDialog } from './judge-actions';
import { judgeStats, matchesJudge, sortJudges } from './judge-stats';
import type { JudgeListFilter, JudgeStatus } from './judge-stats';
import { useJudgeWrites } from './judges.mutations';
import { JUDGE_SEARCH_ID, useJudgesQuery } from './judges.queries';
import { JUDGE_POLL_MS } from './queue.queries';

/** `open-add`: the `/admin/judges/new` deep link, the same list with the create drawer open. */
const props = defineProps<{ openAdd?: boolean }>();
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const crumbs = computed(() => navCrumbsOf(route.path, t));
const { data, isPending, error, refetch } = useJudgesQuery({ pollMs: JUDGE_POLL_MS });
const judges = computed(() => data.value ?? []);
const stats = computed(() => judgeStats(judges.value));
const listFilter = ref<JudgeListFilter>({ status: null, search: '' });
const isFiltered = computed(
  () => listFilter.value.status !== null || listFilter.value.search !== '',
);
const shown = computed(() =>
  sortJudges(judges.value).filter((judge) => matchesJudge(judge, listFilter.value)),
);
const STATUS_ALL = 'all';
const statusOptions = computed(() => [
  { value: STATUS_ALL, label: t('admin.judges.index.all'), count: judges.value.length },
  { value: 'online', label: t('admin.judges.status.online'), count: stats.value.online },
  { value: 'blocked', label: t('admin.judges.status.blocked'), count: stats.value.blocked },
  { value: 'disabled', label: t('admin.judges.status.disabled'), count: stats.value.disabled },
]);
const statusModel = computed({
  get: () => listFilter.value.status ?? STATUS_ALL,
  set: (value: string) =>
    (listFilter.value.status = value === STATUS_ALL ? null : (value as JudgeStatus)),
});
const countText = computed(() =>
  data.value ? t('admin.judges.index.count', data.value.length) : undefined,
);
const clearFilters = () => (listFilter.value = { status: null, search: '' });

/** The row writes that need no confirm: Tắt / Bật lại and Bỏ chặn. */
const writes = useJudgeWrites();
/**
 * The judge a menu pick is about. The drawer and the dialogs read its fresh copy from the polled list, and keep the picked one
 * once it has left the list (a delete), so a closing dialog does not lose its title.
 */
const picked = ref<Judge | null>(null);
const target = computed(
  () => judges.value.find((judge) => judge.name === picked.value?.name) ?? picked.value,
);
const openDialog = ref<JudgeDialog | null>(null);
const isDrawerOpen = ref(false);
const isAddOpen = ref(props.openAdd === true);

function act(action: JudgeAction, judge: Judge) {
  picked.value = judge;
  if (action === 'details') isDrawerOpen.value = true;
  else if (action === 'unblock')
    void writes.patch.run({ name: judge.name, patch: { isBlocked: false } });
  else openDialog.value = action;
}
const toggleDisabled = (judge: Judge) =>
  writes.patch.run({ name: judge.name, patch: { isDisabled: !judge.isDisabled } });

/**
 * The key shown once after a rotation. It lives here, outside QueryState, so a failed refetch cannot unmount it; it is dropped on
 * close, on route leave, and with this page.
 */
const revealed = ref<{ judgeName: string; authKey: string; isNew: boolean } | null>(null);
onBeforeRouteLeave(() => {
  revealed.value = null;
});

/** On the deep link the list replaces `/admin/judges/new` once the drawer has closed and any new key has been read. */
watch([isAddOpen, revealed], ([isOpen, key]) => {
  if (props.openAdd && !isOpen && !key) void router.replace({ name: 'admin-judges' });
});
</script>

<template>
  <div class="flex flex-col gap-6">
    <PageHeader
      :crumbs="crumbs"
      :title="$t('admin.shell.screens.judges')"
      :lead="$t('admin.judges.index.lead')"
      :meta="countText ? [countText] : []"
    >
      <template #actions>
        <AppButton tone="primary" @click="isAddOpen = true">
          {{ $t('admin.judges.index.addButton') }}
        </AppButton>
      </template>
    </PageHeader>
    <QueryState :loading="isPending" :error="error" @retry="refetch()">
      <template #skeleton>
        <div class="flex flex-col gap-6">
          <SkeletonBlock data-skeleton-region="judge-stats" class="h-44 w-full sm:h-20" />
          <SkeletonBlock data-skeleton-region="judge-table" class="h-72 w-full" />
        </div>
      </template>
      <div class="flex flex-col gap-6">
        <JudgeStats :stats="stats" />
        <Notice v-if="writes.patch.failure.value" tone="danger" compact>
          {{ failureTextOf(writes.patch.failure.value) }}
        </Notice>
        <div class="flex flex-col gap-3">
          <div :id="JUDGE_SEARCH_ID">
            <FilterBar
              v-model:search="listFilter.search"
              :search-label="$t('admin.judges.index.search')"
              :result-text="
                isFiltered ? $t('admin.judges.index.shown', { count: shown.length }) : undefined
              "
            >
              <template #view>
                <SegmentedControl
                  v-model="statusModel"
                  :label="$t('admin.judges.index.statusLabel')"
                  :options="statusOptions"
                  size="sm"
                />
              </template>
            </FilterBar>
          </div>
          <JudgesTable
            :judges="shown"
            :filtered="isFiltered"
            :is-busy="writes.patch.isPending.value"
            @toggle-disabled="toggleDisabled"
            @act="act"
            @clear-filters="clearFilters"
          >
            <template #empty>
              <EmptyState compact :kind="ADMIN_BIT_KINDS.empty">
                {{ $t('admin.judges.index.empty') }}
                <template #action>
                  <AppButton @click="isAddOpen = true">{{
                    $t('admin.judges.index.emptyAdd')
                  }}</AppButton>
                </template>
              </EmptyState>
            </template>
          </JudgesTable>
        </div>
        <JudgeQueueCard />
        <Notice tone="info" compact :title="$t('admin.judges.notes.rotate')">
          {{ $t('admin.judges.notes.load') }}
        </Notice>
      </div>
    </QueryState>
    <JudgeAddDrawer
      v-model:visible="isAddOpen"
      @created="(judge, authKey) => (revealed = { judgeName: judge.name, authKey, isNew: true })"
    />
    <JudgeDrawer v-model:visible="isDrawerOpen" :judge="target" />
    <JudgeActionDialogs
      v-model:open="openDialog"
      :judge="target"
      @rotated="(judgeName, authKey) => (revealed = { judgeName, authKey, isNew: false })"
    />
    <JudgeKeyDialog
      :visible="revealed !== null"
      :header="
        revealed?.isNew
          ? $t('admin.judges.key.createdTitle')
          : $t('admin.judges.key.rotatedTitle', { name: revealed?.judgeName ?? '' })
      "
      :auth-key="revealed?.authKey ?? ''"
      @close="revealed = null"
    />
  </div>
</template>
