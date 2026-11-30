<script setup lang="ts">
import Card from '@/components/ui/Card.vue';
import SplitLayout from '@/components/ui/SplitLayout.vue';
import UserLink from '@/components/UserLink.vue';
import { computed } from 'vue';
import EmptyState from '@/components/EmptyState.vue';
import UserContent from '@/components/UserContent.vue';
import { formatDate } from '@/lib/format-date';
import { useLocaleStore } from '@/stores/locale.store';
import OrganizationManageCard from './OrganizationManageCard.vue';
import OrganizationRecentPosts from './OrganizationRecentPosts.vue';
import OrganizationTopMembers from './OrganizationTopMembers.vue';
import { joinModeKey, slotsLine } from './organization-facts';
import { useOrganization } from './use-organization';

const { query } = useOrganization();
const locale = useLocaleStore();
const organization = computed(() => query.data.value);
const viewer = computed(() => organization.value?.viewer);
const showsManageCard = computed(
  () =>
    viewer.value?.canAdminister === true ||
    viewer.value?.canCreateProblem === true ||
    viewer.value?.canCreateContest === true,
);
const places = computed(() => (organization.value ? slotsLine(organization.value) : null));
const founded = computed(() =>
  organization.value ? formatDate(organization.value.createdAt, 'date', locale.locale) : '',
);
</script>

<template>
  <SplitLayout v-if="organization">
    <Card
      v-if="organization.aboutHtml || viewer?.canAdminister"
      padding="md"
      class="flex flex-col gap-4"
    >
      <h2 class="text-base font-semibold tracking-tight">{{ $t('orgs.about') }}</h2>
      <UserContent v-if="organization.aboutHtml" :html="organization.aboutHtml" />
      <EmptyState v-else>{{ $t('orgs.noAbout') }}</EmptyState>
    </Card>
    <OrganizationRecentPosts :keeps-empty="viewer?.canAdminister === true" />
    <OrganizationTopMembers v-if="organization.memberCount > 0" />
    <template #aside>
      <OrganizationManageCard v-if="showsManageCard" :organization="organization" />
      <Card data-testid="organization-admins" padding="md" class="flex flex-col gap-4">
        <ul class="flex flex-col gap-1 text-sm text-muted-foreground">
          <li>{{ $t(joinModeKey(organization.isOpen)) }}</li>
          <li v-if="places">{{ $t(places.key, places.params ?? {}) }}</li>
          <li>{{ $t('orgs.founded', { date: founded }) }}</li>
        </ul>
        <div
          v-if="organization.admins.length"
          class="flex flex-col gap-2 border-t border-border pt-4"
        >
          <h2 class="text-base font-semibold tracking-tight">{{ $t('orgs.admins') }}</h2>
          <ul class="flex flex-col gap-2">
            <li
              v-for="admin in organization.admins"
              :key="admin.id"
              class="flex items-center gap-2"
            >
              <UserLink :username="admin.username" :rating="admin.rating" size="sm" />
            </li>
          </ul>
        </div>
      </Card>
    </template>
  </SplitLayout>
</template>
