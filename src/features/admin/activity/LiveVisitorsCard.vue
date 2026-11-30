<script setup lang="ts">
import { computed, ref } from 'vue';
import QueryState from '@/components/QueryState.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import { formatDate } from '@/lib/format-date';
import { useLocaleStore } from '@/stores/locale.store';
import AdminUserLabel from '../ui/AdminUserLabel.vue';
import { CARD, buttonClass } from '../ui/controls';
import AdminFormSection from '../ui/form/AdminFormSection.vue';
import { useLiveActivityQuery } from './live-activity.queries';

const locale = useLocaleStore();
const page = ref(1);
const live = useLiveActivityQuery(page);

const counts = computed(() => live.data.value);
const users = computed(() => counts.value?.users ?? []);
const mayHaveNextPage = computed(() => counts.value?.hasMore ?? false);
</script>

<template>
  <section data-testid="live-visitors" :class="CARD">
    <AdminFormSection
      :title="$t('admin.activity.live.heading')"
      :description="$t('admin.activity.live.window', { minutes: counts?.windowMinutes ?? 0 })"
      :columns="1"
    >
      <QueryState :loading="live.isPending.value" :error="live.error.value" @retry="live.refetch()">
        <template #skeleton><SkeletonBlock class="h-32 w-full" /></template>
        <ul v-if="users.length > 0" class="m-0 flex list-none flex-col divide-y divide-border p-0">
          <li
            v-for="entry in users"
            :key="entry.user.id"
            class="flex min-h-(--qa-row) flex-wrap items-center justify-between gap-x-2 text-sm"
          >
            <AdminUserLabel
              :username="entry.user.username"
              :rating="entry.user.rating"
              class="max-w-full"
            />
            <time
              :datetime="entry.lastSeenAt"
              class="font-mono text-caption leading-4 text-muted-foreground tabular-nums"
            >
              {{ formatDate(entry.lastSeenAt, 'datetime', locale.locale) }}
            </time>
          </li>
        </ul>
        <p v-else class="m-0 text-sm text-muted-foreground">
          {{ $t('admin.activity.live.empty') }}
        </p>
        <div v-if="page > 1 || mayHaveNextPage" class="flex justify-end gap-2">
          <button
            v-if="page > 1"
            type="button"
            :class="buttonClass('secondary', 'sm')"
            @click="page -= 1"
          >
            {{ $t('admin.activity.live.previousPage') }}
          </button>
          <button
            v-if="mayHaveNextPage"
            type="button"
            :class="buttonClass('secondary', 'sm')"
            @click="page += 1"
          >
            {{ $t('admin.activity.live.nextPage') }}
          </button>
        </div>
      </QueryState>
    </AdminFormSection>
  </section>
</template>
