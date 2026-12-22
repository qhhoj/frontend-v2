<script setup lang="ts">
import { computed, ref, toRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import type { ContestDetail } from '@/api/types/contests';
import type { ProblemDetail } from '@/api/types/problems';
import SplitLayout from '@/components/ui/SplitLayout.vue';
import Tabs from '@/components/ui/Tabs.vue';
import ProblemArchivedNotice from '@/features/organizations/problems/ProblemArchivedNotice.vue';
import { useMediaQuery } from '@/lib/use-media-query';
import { useSessionStore } from '@/stores/session.store';
import ProblemHeader from './ProblemHeader.vue';
import ProblemMain from './ProblemMain.vue';
import ProblemRail from './ProblemRail.vue';
import SubmitDock from './SubmitDock.vue';
import { problemPanelId } from './problem-layout';
import type { PROBLEM_LAYOUT } from './problem-layout';
import { useScoreScale } from './use-contest-problem';
import { useSubmitForm } from './use-submit-form';

/**
 * A loaded problem: header with tabs, the panels, the rail and the submit dock. The page keys it by viewer and code, so
 * another problem or account never inherits the typed code, pick or file.
 */
const props = defineProps<{
  problem: ProblemDetail;
  tabs: { id: string; labelKey: string }[];
  layout: (typeof PROBLEM_LAYOUT)[keyof typeof PROBLEM_LAYOUT];
  /** The viewer's contest holding this problem (its points and the viewer's cell replace the site-wide facts). */
  contest?: ContestDetail | null;
  /** False for an ended contest shown for context: submissions are practice ones, so they score on the site's scale. */
  contestIsLive?: boolean;
}>();
const tab = defineModel<string>('tab', { required: true });
defineEmits<{ gone: [] }>();
const route = useRoute();
// The submit form is this component's: beside the statement the rail's card opens the dock; where the rail stacks
// under the statement (phones, tablets) the sheet's bar is the only way in.
const session = useSessionStore();
const isSignedIn = computed(() => session.status === 'authenticated');
const usesSheet = useMediaQuery(() => props.layout.stacked);
/** Dock and sheet start closed, so the statement is what the viewer sees first. */
const submitOpen = ref(false);
// An anonymous viewer would only get a 401 for the fetch, so it is not started.
const resubmitId = computed(() =>
  isSignedIn.value && typeof route.query.resubmit === 'string' ? route.query.resubmit : null,
);
// `?resubmit=`: the prefilled code is the point of the visit, so the dock or sheet opens for it. Every time the id
// appears, not only on load: an anonymous viewer arrives with it after signing in.
watch(
  resubmitId,
  (id) => {
    if (id) submitOpen.value = true;
  },
  { immediate: true },
);
const scaleContest = () => (props.contestIsLive === false ? null : props.contest);
const submitForm = useSubmitForm(toRef(props, 'problem'), resubmitId, scaleContest);
const scoreScale = useScoreScale(() => props.problem, scaleContest);
const hasEditorial = computed(() => props.tabs.some((candidate) => candidate.id === 'editorial'));
const { t } = useI18n();
const tabItems = computed(() =>
  props.tabs.map(({ id, labelKey }) => ({
    key: id,
    label: t(labelKey),
    panelId: problemPanelId(id),
  })),
);
</script>

<template>
  <ProblemArchivedNotice :code="problem.code" :organization-ids="problem.organizations" />
  <ProblemHeader
    :problem="problem"
    :is-signed-in="isSignedIn"
    :contest="contest"
    :section="tab === 'editorial' ? 'editorial' : 'statement'"
  >
    <Tabs
      v-if="tabs.length > 1"
      v-model="tab"
      :items="tabItems"
      :label="$t('problem.tabsLabel')"
      variant="underline"
      overflow="menu"
    />
  </ProblemHeader>
  <SplitLayout
    v-if="!contest"
    :aside-label="$t('problem.rail.railLabel')"
    :aside-first-below-lg="false"
  >
    <ProblemMain
      :problem="problem"
      :tab="tab"
      :tab-count="tabs.length"
      :has-editorial="hasEditorial"
      @gone="$emit('gone')"
    />
    <template #aside>
      <ProblemRail
        v-model:open="submitOpen"
        :problem="problem"
        :is-signed-in="isSignedIn"
        :uses-sheet="usesSheet"
        :has-editorial="hasEditorial"
        :scale="scoreScale"
      />
    </template>
  </SplitLayout>
  <!-- Inside a contest the contest's rail is already on the left: the two columns wait for `xl`. -->
  <div v-else :class="layout.grid">
    <div class="flex min-w-0 flex-col gap-6">
      <ProblemMain
        :problem="problem"
        :tab="tab"
        :tab-count="tabs.length"
        :has-editorial="hasEditorial"
        @gone="$emit('gone')"
      />
    </div>
    <aside :aria-label="$t('problem.rail.railLabel')" class="flex min-w-0 flex-col gap-6">
      <ProblemRail
        v-model:open="submitOpen"
        :problem="problem"
        :is-signed-in="isSignedIn"
        :uses-sheet="usesSheet"
        :has-editorial="hasEditorial"
        :scale="scoreScale"
      />
    </aside>
  </div>
  <!-- Keyed by code: another problem never inherits the typed code, pick or file. -->
  <SubmitDock
    :key="problem.code"
    v-model:open="submitOpen"
    :problem="problem"
    :form="submitForm"
    :uses-sheet="usesSheet"
    :is-signed-in="isSignedIn"
  />
</template>
