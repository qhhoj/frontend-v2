<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import type { OrganizationDetail } from '@/api/types/organizations';
import StatePanel from '@/components/StatePanel.vue';
import Tabs from '@/components/ui/Tabs.vue';
import type { TabItem } from '@/components/ui/Tabs.vue';
import { formatNumber } from '@/lib/format';
import { useLocaleStore } from '@/stores/locale.store';
import JoinRequestsPanel from '@/features/admin/organizations/JoinRequestsPanel.vue';
import MembersPanel from '@/features/admin/organizations/MembersPanel.vue';
import OrganizationHistoryPanel from '@/features/admin/organizations/OrganizationHistoryPanel.vue';
import { useJoinRequestsQuery } from './organizations.queries';
import OrganizationInfoForm from './manage/OrganizationInfoForm.vue';
import { useOrganization } from './use-organization';

/**
 * "Quản lý" (variant A): legacy `EditOrganization`, the join requests and `KickUserWidgetView` for the organization's own
 * administrators, who need no staff permission. Four in-page tabs (no query parameter): what waits comes first, the join
 * requests, then the members, the profile form and the history. Every panel stays mounted (`v-show`) so unsaved edits in the form
 * survive a tab switch.
 */
const router = useRouter();
const { slug, query } = useOrganization();
const organization = computed(() => query.data.value);
const canAdminister = computed(() => organization.value?.viewer?.canAdminister === true);
const { t } = useI18n();
const locale = useLocaleStore();
const section = ref('requests');
/** The same pending query the header's tab and the requests panel read. */
const pending = useJoinRequestsQuery(() => slug.value, 'P', 1, canAdminister);
const pendingTotal = computed(() => pending.data.value?.meta.total ?? 0);
const tabs = computed<TabItem[]>(() => [
  {
    key: 'requests',
    label: t('orgs.manageTabs.requests'),
    count: pendingTotal.value ? formatNumber(pendingTotal.value, locale.locale) : null,
    countTone: 'accent',
    countLabel: t('orgAdmin.pendingBadge', {
      count: formatNumber(pendingTotal.value, locale.locale),
    }),
  },
  { key: 'members', label: t('orgs.manageTabs.members') },
  { key: 'info', label: t('orgs.manageTabs.info') },
  { key: 'history', label: t('orgs.manageTabs.history') },
]);

/** A changed slug moves the page to the organization's new address. */
async function onSaved(saved: OrganizationDetail) {
  if (saved.slug !== slug.value)
    await router.replace({ name: 'organization-manage', params: { slug: saved.slug } });
}
</script>

<template>
  <StatePanel
    v-if="organization && !canAdminister"
    kind="forbidden"
    :title="$t('orgMembership.forbiddenTitle')"
  />
  <div v-else-if="organization" data-testid="org-manage" class="flex flex-col gap-6">
    <Tabs v-model="section" :items="tabs" :label="$t('orgs.manageTabs.label')" overflow="scroll" />
    <JoinRequestsPanel
      v-show="section === 'requests'"
      :key="`requests-${organization.slug}`"
      class="max-w-3xl"
      :slug="organization.slug"
    />
    <MembersPanel
      v-show="section === 'members'"
      :key="`members-${organization.slug}`"
      :slug="organization.slug"
    />
    <OrganizationInfoForm
      v-show="section === 'info'"
      :key="organization.id"
      :slug="organization.slug"
      @saved="onSaved"
    />
    <OrganizationHistoryPanel
      v-show="section === 'history'"
      :key="`history-${organization.slug}`"
      :slug="organization.slug"
    />
  </div>
</template>
