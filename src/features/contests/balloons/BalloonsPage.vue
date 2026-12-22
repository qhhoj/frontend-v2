<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Notice from '@/components/ui/Notice.vue';
import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import { BALLOON_PAGE_SIZE } from '@/api/balloons.api';
import { ApiError } from '@/api/client';
import type { Balloon, BalloonState } from '@/api/types/contest-ops';
import EmptyState from '@/components/EmptyState.vue';
import Card from '@/components/ui/Card.vue';
import InlineBit from '@/components/InlineBit.vue';
import QueryState from '@/components/QueryState.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import StatePanel from '@/components/StatePanel.vue';
import SubmissionPager from '@/features/submissions/SubmissionPager.vue';
import { translate } from '@/i18n';
import { pageFromQuery } from '@/lib/paging';
import { usePageTitle } from '@/router/page-title';
import { EXTRAS_BITS } from '../contest-extras-bits';
import { useBalloonsQuery } from '../contest-extras.queries';
import { useContestQuery } from '../contests.queries';
import {
  BALLOON_STATES,
  balloonRowId,
  balloonStateOf,
  deliveryFailureKey,
  retryAfterOf,
} from './balloon-queue';
import BalloonRow from './BalloonRow.vue';
import { useBalloonDelivery } from './use-balloon-delivery';

const SKELETON_ROWS = 6;
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const key = computed(() => String(route.params.key));
const state = computed(() => balloonStateOf(route.query.state));
const page = computed(() => pageFromQuery(route.query.page));
const { data: contest } = useContestQuery(key);
usePageTitle(() =>
  contest.value ? `${translate('balloons.title')} · ${contest.value.name}` : undefined,
);
const query = computed(() => ({
  state: state.value,
  page: page.value,
  pageSize: BALLOON_PAGE_SIZE,
}));
const { data: queue, error, isPending, refetch } = useBalloonsQuery(key, query);
const delivery = useBalloonDelivery(() => key.value);
const statusOf = (code: number) => error.value instanceof ApiError && error.value.status === code;
const isForbidden = computed(() => statusOf(403));
const isMissing = computed(() => statusOf(404));
const counts = computed(() => queue.value?.counts ?? { pendingTotal: null, deliveredTotal: null });
/** A volunteer during a freeze gets no times and no counts (the live ranking must not be rebuilt from them). */
const isHidden = computed(() => queue.value !== undefined && counts.value.pendingTotal === null);
/** The pending and delivered segments show their totals; `all` shows none. */
const TOTAL_KEYS: Partial<Record<BalloonState, 'pendingTotal' | 'deliveredTotal'>> = {
  pending: 'pendingTotal',
  delivered: 'deliveredTotal',
};
const totalOf = (option: BalloonState) => {
  const totalKey = TOTAL_KEYS[option];
  return totalKey ? (counts.value[totalKey] ?? undefined) : undefined;
};
const stateOptions = computed(() =>
  BALLOON_STATES.map((option) => ({
    value: option,
    label: translate(`balloons.states.${option}`),
    count: totalOf(option),
    countTestid: `${option}-total`,
  })),
);
const isAllDelivered = computed(
  () => state.value === 'pending' && (counts.value.deliveredTotal ?? 0) > 0,
);
const pendingAnnouncement = computed(() =>
  counts.value.pendingTotal === null
    ? ''
    : translate(
        'balloons.pendingCount',
        { count: counts.value.pendingTotal },
        counts.value.pendingTotal,
      ),
);

const root = ref<HTMLElement | null>(null);
/**
 * Delivering drops the row from the pending list, taking the focused button with it: focus the row
 * that took its place.
 */
async function toggleKeepingFocus(item: Balloon) {
  const index =
    queue.value?.items.findIndex((row) => balloonRowId(row) === balloonRowId(item)) ?? 0;
  await delivery.toggle(item);
  await nextTick();
  if (document.activeElement && document.activeElement !== document.body) return;
  const buttons = root.value?.querySelectorAll<HTMLElement>('[data-testid="balloon-row"] button');
  const target = buttons?.[Math.min(index, (buttons?.length ?? 1) - 1)];
  (target ?? root.value?.querySelector<HTMLElement>('[aria-pressed="true"]'))?.focus();
}
const listTo = { name: 'contests' };
const contestTo = computed(() => ({ name: 'contest', params: { key: key.value } }));
const crumbs = computed(() => [
  { label: t('contests.title'), to: listTo },
  { label: contest.value?.name ?? key.value, to: contestTo.value },
  { label: t('balloons.title') },
]);
const back = computed(() => ({ to: contestTo.value, label: contest.value?.name ?? key.value }));
const go = (patch: Record<string, string | undefined>) =>
  void router.replace({ query: { ...route.query, page: undefined, ...patch } });
</script>

<template>
  <div ref="root" class="page-column">
    <StatePanel
      v-if="isMissing"
      kind="notFound"
      is-page-heading
      :title="$t('balloons.missingTitle')"
      :body="$t('balloons.missingBody')"
    />
    <StatePanel
      v-else-if="isForbidden"
      kind="forbidden"
      is-page-heading
      :title="$t('balloons.forbiddenTitle')"
      :body="$t('balloons.forbiddenBody')"
    />
    <template v-else>
      <PageHeader :title="$t('balloons.title')" :crumbs="crumbs" :back="back">
        <template #start><InlineBit :kind="EXTRAS_BITS.balloonsHeading" /></template>
        <template #actions>
          <AppButton :to="{ name: 'contest-balloons-print', params: { key } }">{{
            $t('balloons.printLink')
          }}</AppButton>
        </template>
      </PageHeader>
      <p role="status" class="sr-only">{{ pendingAnnouncement }}</p>
      <SegmentedControl
        :label="$t('balloons.title')"
        :options="stateOptions"
        :model-value="state"
        class="self-start whitespace-nowrap"
        @update:model-value="go({ state: $event === 'pending' ? undefined : $event })"
      />
      <Notice v-if="isHidden" inline data-testid="balloons-frozen">{{
        $t('balloons.frozenNote')
      }}</Notice>
      <Notice
        v-if="delivery.failure.value"
        tone="danger"
        :bit="EXTRAS_BITS.balloonRefused"
        data-testid="balloon-failure"
      >
        {{ $t(deliveryFailureKey(delivery.failure.value))
        }}<template v-if="retryAfterOf(delivery.failure.value) !== null">
          {{
            $t('balloons.retryAfter', { seconds: retryAfterOf(delivery.failure.value) })
          }}</template
        >
      </Notice>
      <QueryState :loading="isPending" :error="error" @retry="refetch()">
        <template #skeleton>
          <Card as="div" data-region="balloon-list" class="flex flex-col gap-3 p-4">
            <SkeletonBlock
              v-for="index in SKELETON_ROWS"
              :key="index"
              data-skeleton-region="balloon-row"
              class="h-14 w-full"
            />
          </Card>
        </template>
        <Card v-if="queue && queue.items.length === 0" as="div">
          <EmptyState
            compact
            :kind="isAllDelivered ? EXTRAS_BITS.balloonsAllDelivered : EXTRAS_BITS.balloonsEmpty"
          >
            {{ isAllDelivered ? $t('balloons.allDelivered') : $t(`balloons.empty.${state}`) }}
          </EmptyState>
        </Card>
        <Card v-else-if="queue" as="div" data-region="balloon-list">
          <ul class="m-0 list-none p-0">
            <BalloonRow
              v-for="item in queue.items"
              :key="balloonRowId(item)"
              :balloon="item"
              :show-state="state === 'all'"
              :is-busy="delivery.busyId.value === balloonRowId(item)"
              @toggle="toggleKeepingFocus(item)"
            />
          </ul>
        </Card>
        <SubmissionPager
          :page="page"
          :page-size="BALLOON_PAGE_SIZE"
          :total="queue?.total"
          :item-count="queue?.items.length ?? 0"
          @update:page="(target) => go({ page: target > 1 ? String(target) : undefined })"
        />
      </QueryState>
    </template>
  </div>
</template>
