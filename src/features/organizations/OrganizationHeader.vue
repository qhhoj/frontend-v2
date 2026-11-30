<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { OrganizationDetail } from '@/api/types/organizations';
import AdminEditLink from '@/features/admin/edit-link/AdminEditLink.vue';
import { organizationEditTarget } from '@/features/admin/edit-link/admin-edit-targets';
import ShortLinkButton from '@/features/short-links/ShortLinkButton.vue';
import { shortLinkPath } from '@/features/short-links/short-link-path';
import { formatNumber } from '@/lib/format';
import { medalClass } from '@/lib/medal';
import { PHONE_QUERY, useMediaQuery } from '@/lib/use-media-query';
import { useLocaleStore } from '@/stores/locale.store';
import { useSessionStore } from '@/stores/session.store';
import MembershipChip from './MembershipChip.vue';
import MembershipPanel from './MembershipPanel.vue';
import OrganizationLogo from './OrganizationLogo.vue';
import OrganizationMenu from './OrganizationMenu.vue';
import OrganizationTabsNav from './OrganizationTabsNav.vue';
import { membershipState } from './membership-state';

/**
 * The organization's page header: crumbs (back on a phone), the logo in `#start`, the viewer's standing with the edit pencil
 * and short link, three facts (rank, members, points; how to join, places and the founding date are in the overview's rail),
 * the way in (`MembershipPanel`) or, for a member, the ⋯ menu that holds "Rời tổ chức", and the page's tabs. `rank` is null
 * while unknown.
 */
const props = defineProps<{ organization: OrganizationDetail; rank: number | null }>();
const { t } = useI18n();
/** On a phone the actions drop under the title; the lone ⋯ would take a row of its own, so it joins the chips line instead. */
const isPhone = useMediaQuery(PHONE_QUERY);
const locale = useLocaleStore();
const session = useSessionStore();
const editTarget = computed(() => organizationEditTarget(session.user, props.organization));
const state = computed(() => membershipState(props.organization, session.user !== null));
/** Members leave through ⋯, administrators too (the chip shows them as administrators, not members). */
const isMember = computed(() => session.user !== null && !!props.organization.viewer?.isMember);
const memberCount = computed(() => formatNumber(props.organization.memberCount, locale.locale));
const performancePoints = computed(() =>
  formatNumber(props.organization.performancePoints, locale.locale),
);
const crumbs = computed(() => [
  { label: t('orgs.title'), to: { name: 'organizations' } },
  { label: props.organization.name },
]);
const back = computed(() => ({ to: { name: 'organizations' }, label: t('orgs.title') }));
</script>

<template>
  <PageHeader
    data-testid="organization-header"
    :title="organization.name"
    :crumbs="crumbs"
    :back="back"
  >
    <template #start><OrganizationLogo :organization="organization" /></template>
    <template #meta>
      <span
        data-testid="organization-facts"
        class="flex flex-wrap items-center gap-x-2 tabular-nums"
      >
        <span>{{ organization.shortName }}</span>
        <template v-if="rank !== null">
          <span aria-hidden="true">·</span>
          <span>
            {{ $t('orgs.rankLabel') }} <b :class="medalClass(rank)">#{{ rank }}</b>
          </span>
        </template>
        <span aria-hidden="true">·</span>
        <span>{{ $t('orgs.membersMeta', { count: memberCount }) }}</span>
        <span aria-hidden="true">·</span>
        <span class="text-positive">{{ $t('orgs.ppMeta', { pp: performancePoints }) }}</span>
      </span>
      <MembershipChip :state="state" />
      <AdminEditLink :to="editTarget" />
      <ShortLinkButton
        compact
        :path="shortLinkPath({ kind: 'organization', slug: organization.slug })"
      />
      <OrganizationMenu v-if="isMember && isPhone" :organization="organization" />
    </template>
    <template #actions>
      <OrganizationMenu v-if="isMember && !isPhone" :organization="organization" />
      <MembershipPanel :organization="organization" :state="state" />
    </template>
    <template #tabs><OrganizationTabsNav :organization="organization" /></template>
  </PageHeader>
</template>
