<script setup lang="ts">
import { computed } from 'vue';
import Notice from '@/components/ui/Notice.vue';
import { useArchivedInQuery } from './org-problems.queries';

/** The notice above a problem one of the viewer's organizations archived; archiving never hides it from them. */
const props = defineProps<{ code: string; organizationIds: string[] }>();
const { data } = useArchivedInQuery(
  () => props.code,
  () => props.organizationIds.length > 0,
);
const names = computed(() =>
  (data.value?.organizations ?? []).map((organization) => organization.name).join(', '),
);
</script>

<template>
  <Notice v-if="names" data-testid="archived-notice" tone="info">
    {{ $t('problemArchive.notice', { names }) }}
  </Notice>
</template>
