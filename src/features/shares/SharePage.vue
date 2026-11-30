<script setup lang="ts">
import { Flag } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ApiError } from '@/api/client';
import QueryState from '@/components/QueryState.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import StatePanel from '@/components/StatePanel.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Card from '@/components/ui/Card.vue';
import Chip from '@/components/ui/Chip.vue';
import type { MenuEntry } from '@/components/ui/Menu.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import SplitLayout from '@/components/ui/SplitLayout.vue';
import { useToast } from '@/components/ui/use-toast';
import LanguageLabel from '@/components/language/LanguageLabel.vue';
import CasesTable from '@/features/submissions/CasesTable.vue';
import TestOverview from '@/features/submissions/TestOverview.vue';
import { translate } from '@/i18n';
import { usePageTitle } from '@/router/page-title';
import ReportShareDialog from './ReportShareDialog.vue';
import ShareCodeCard from './ShareCodeCard.vue';
import ShareDetailsCard from './ShareDetailsCard.vue';
import ShareResultCard from './ShareResultCard.vue';
import { expiryMessage } from './share-expiry';
import { shareFailureOf } from './share-failure';
import { useNoIndex } from './use-no-index';
import { useShareQuery } from './shares.queries';

/**
 * `/c/:code`, the public page of a share (no sign-in, `noindex`). Two columns from `lg` (`SplitLayout`): the main column holds the
 * result (a copy), the code and the tests; the rail holds the details. Below that one column in that order. A paste has only
 * the details in its rail. The API answers 404 alike for an unknown, expired and taken-down link, and 403 for a copy whose
 * problem sits in a contest that is not over (or whose source the setter now hides), so each answer gets one panel; the
 * owner and staff get the copy with a notice instead (`hiddenReason`, `takenDown`).
 */
const route = useRoute();
useNoIndex();
const code = computed(() => String(route.params.code));
const { data: share, isPending, error, refetch } = useShareQuery(code);

const failure = computed(() => (error.value ? shareFailureOf(error.value) : null));
const isGone = computed(() => error.value instanceof ApiError && error.value.code === 'not_found');
const blockedKey = computed(() => {
  return failure.value?.kind === 'blocked' ? `share.refusal.${failure.value.reason}` : null;
});
const isSubmission = computed(() => share.value?.kind === 'submission' && !!share.value.copy);
const heading = computed(() => {
  const row = share.value;
  if (!row) return translate('pages.share');
  if (row.title) return row.title;
  return row.problem?.name ?? translate(`share.kind.${row.kind}`);
});
usePageTitle(() => (share.value ? heading.value : null));

const toast = useToast();
const isReportOpen = ref(false);
/** The reader's "report" is a rare action: it sits in the header's menu, not in the rail. */
const overflow = computed<MenuEntry[]>(() =>
  share.value?.viewer.canReport
    ? [
        {
          label: translate('share.report.open'),
          icon: Flag,
          run: () => (isReportOpen.value = true),
        },
      ]
    : [],
);
</script>

<template>
  <div class="page-column">
    <Card v-if="isGone" as="div">
      <StatePanel
        kind="notFound"
        :title="$t('share.state.goneTitle')"
        :body="$t('share.state.goneBody')"
        is-page-heading
      >
        <AppButton tone="primary" :to="{ name: 'home' }">{{ $t('share.state.home') }}</AppButton>
      </StatePanel>
    </Card>
    <Card v-else-if="blockedKey" as="div">
      <StatePanel
        kind="forbidden"
        :title="$t(`${blockedKey}.title`)"
        :body="$t(`${blockedKey}.body`)"
        is-page-heading
      >
        <AppButton :to="{ name: 'home' }">{{ $t('share.state.home') }}</AppButton>
      </StatePanel>
    </Card>
    <QueryState v-else :loading="isPending" :error="error" @retry="refetch()">
      <template #skeleton>
        <SkeletonBlock class="h-10 w-72" />
        <SkeletonBlock class="h-96 w-full" />
      </template>
      <template v-if="share">
        <PageHeader
          :title="heading"
          :back="
            share.viewer.isOwner
              ? { to: { name: 'settings-shares' }, label: $t('share.list.heading') }
              : undefined
          "
          :overflow="overflow"
        >
          <template #meta>
            <Chip tone="neutral">{{ $t(`share.kind.${share.kind}`) }}</Chip>
            <Chip tone="neutral"><LanguageLabel :language="share.language" /></Chip>
            <Chip tone="neutral">{{ expiryMessage(share.expiresAt, Date.now()) }}</Chip>
          </template>
        </PageHeader>
        <SplitLayout :aside-first-below-lg="false">
          <ShareResultCard v-if="isSubmission && share.copy" :share="share" :copy="share.copy" />
          <ShareCodeCard :share="share" />
          <CasesTable
            v-if="isSubmission && share.copy"
            :summarized="false"
            :cases="share.copy.cases"
            :batches="share.copy.batches"
            :total-cases="share.copy.caseCount"
            :running="false"
            :compile-error="share.copy.status === 'CE' ? share.copy.compileLog : null"
            :compile-log-hidden="share.copy.status === 'CE' && !share.copy.compileLog"
          >
            <template #footer>
              <TestOverview
                :cases="share.copy.cases"
                :batches="share.copy.batches"
                :points="share.copy.points"
                :problem-points="share.copy.problemPoints"
                :case-points="share.copy.casePoints"
                :case-total="share.copy.caseTotal"
                :running="false"
              />
            </template>
          </CasesTable>
          <template #aside><ShareDetailsCard :share="share" /></template>
        </SplitLayout>
        <ReportShareDialog
          v-model:visible="isReportOpen"
          :code="share.code"
          @sent="toast.show({ text: $t('share.report.sent') })"
        />
      </template>
    </QueryState>
  </div>
</template>
