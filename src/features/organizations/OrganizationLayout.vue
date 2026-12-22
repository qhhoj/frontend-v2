<script setup lang="ts">
import { computed } from 'vue';
import { loadErrorOf } from '@/api/load-error';
import QueryState from '@/components/QueryState.vue';
import StatePanel from '@/components/StatePanel.vue';
import AppButton from '@/components/ui/AppButton.vue';
import { usePageTitle } from '@/router/page-title';
import OrganizationHeader from './OrganizationHeader.vue';
import OrganizationHeaderSkeleton from './OrganizationHeaderSkeleton.vue';
import { isNotFoundError, useOrganization, useOrganizationRank } from './use-organization';

const { slug, query } = useOrganization();
const organization = computed(() => query.data.value);
const rank = useOrganizationRank(slug, () => organization.value !== undefined);
const isNotFound = computed(() => isNotFoundError(loadErrorOf(query)));
usePageTitle(() => organization.value?.name);
</script>

<template>
  <div v-if="isNotFound" class="page-gutter py-6">
    <StatePanel
      kind="notFound"
      :title="$t('orgs.notFoundTitle')"
      :body="$t('orgs.notFoundBody')"
      is-page-heading
    >
      <AppButton :to="{ name: 'organizations' }">{{ $t('orgs.backToList') }}</AppButton>
    </StatePanel>
  </div>
  <div v-else class="page-column">
    <QueryState
      :loading="query.isPending.value"
      :error="query.error.value"
      @retry="query.refetch()"
    >
      <template #skeleton><OrganizationHeaderSkeleton /></template>
      <OrganizationHeader v-if="organization" :organization="organization" :rank="rank" />
    </QueryState>
    <RouterView />
  </div>
</template>
