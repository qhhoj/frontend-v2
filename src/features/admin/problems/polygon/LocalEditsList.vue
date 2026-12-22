<script setup lang="ts">
import { computed, useId } from 'vue';
import type { Schemas } from '@/api/schemas';
import { localEditsRowsOf } from './polygon-summary';

/** Which judging settings a sync kept as edited on QHHOJ and which it took from the package. */
const props = defineProps<{
  localEdits: Schemas['LocalEditsResponse'];
  /** True to title the list as the sync that just ended. */
  isLastSync?: boolean;
}>();
const rows = computed(() => localEditsRowsOf(props.localEdits));
const titleId = useId();
</script>

<template>
  <section
    v-if="rows.length"
    class="flex flex-col gap-1"
    :aria-labelledby="titleId"
    data-testid="local-edits"
  >
    <h3 :id="titleId" class="font-semibold">
      {{ $t(`admin.polygonLink.progress.localEdits.${isLastSync ? 'lastSyncTitle' : 'title'}`) }}
    </h3>
    <dl class="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 gap-y-1 text-sm">
      <template v-for="row in rows" :key="row.kind">
        <dt class="text-muted-foreground">
          {{ $t(`admin.polygonLink.progress.localEdits.${row.kind}`) }}
        </dt>
        <dd class="break-words" :data-local-edits="row.kind">{{ row.names }}</dd>
      </template>
    </dl>
  </section>
</template>
