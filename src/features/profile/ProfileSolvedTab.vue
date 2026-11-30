<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import type { SolvedGroup } from '@/api/types/users';
import EmptyState from '@/components/EmptyState.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Card from '@/components/ui/Card.vue';
import PageSection from '@/components/ui/PageSection.vue';
import Chip from '@/components/ui/Chip.vue';
import QueryState from '@/components/QueryState.vue';
import { useSolvedQuery } from '@/features/users/users.queries';
import { useLocaleStore } from '@/stores/locale.store';
import { formatNumber, scoreBelowFull } from '@/lib/format';
import ProfileTabSkeleton from './ProfileTabSkeleton.vue';

/** The problems a user has solved, grouped by tag; each row shows the points earned of the maximum. */
const route = useRoute();
const locale = useLocaleStore();
const username = computed(() => String(route.params.username));
const { data, error, isPending, refetch } = useSolvedQuery(username);
const groups = computed<SolvedGroup[]>(() => data.value?.groups ?? []);
const isFullScore = (points: number, total: number) => points >= total;
</script>

<template>
  <QueryState :loading="isPending" :error="error" @retry="refetch()">
    <template #skeleton><ProfileTabSkeleton :rows="3" kind="groups" /></template>
    <Card v-if="!groups.length" as="div">
      <EmptyState>
        {{ $t('profileTabs.noSolved') }}
        <template #action>
          <AppButton to="/problems">{{ $t('nav.problems') }}</AppButton>
        </template>
      </EmptyState>
    </Card>
    <div v-else class="flex flex-col gap-4">
      <PageSection
        v-for="group in groups"
        :key="group.name"
        :title="group.name"
        :count="
          $t('profileTabs.groupLine', {
            count: group.problems.length,
            points: formatNumber(group.points, locale.locale, 1),
          })
        "
      >
        <Card as="div" padding="sm">
          <ul class="flex flex-col divide-y divide-border">
            <li
              v-for="problem in group.problems"
              :key="problem.code"
              class="flex flex-wrap items-center justify-between gap-2 px-2 py-2.5"
            >
              <div class="flex min-w-0 flex-col">
                <RouterLink
                  :to="{ name: 'problem', params: { code: problem.code } }"
                  class="font-semibold text-primary-text hover:underline"
                >
                  {{ problem.name }}
                </RouterLink>
                <span class="font-mono text-caption leading-4 text-muted-foreground">{{
                  problem.code
                }}</span>
              </div>
              <Chip
                :tone="isFullScore(problem.points, problem.total) ? 'success' : 'warning'"
                class="font-mono"
              >
                {{
                  formatNumber(scoreBelowFull(problem.points, problem.total, 1), locale.locale, 1)
                }}/{{ formatNumber(problem.total, locale.locale, 1) }}
              </Chip>
            </li>
          </ul>
        </Card>
      </PageSection>
    </div>
  </QueryState>
</template>
