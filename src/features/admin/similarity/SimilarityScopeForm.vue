<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import AppButton from '@/components/ui/AppButton.vue';
import Card from '@/components/ui/Card.vue';
import FormField from '@/components/ui/FormField.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import TextInput from '@/components/ui/TextInput.vue';
import type { SimilarityScope, SimilarityScopeKind } from '@/api/types/similarity';
import { scopeKindOf, scopeValueOf } from './similarity-runs';

/**
 * The scope picker: a problem or a contest, its code, "Xem". Starting a run is the page header's one primary (it needs only the
 * scope), so this card holds just the choice and, once a scope is picked, the hourly limit as a hint.
 */
const props = defineProps<{ scope: SimilarityScope | null }>();
const emit = defineEmits<{ view: [scope: SimilarityScope] }>();

const { t } = useI18n();
const kind = ref<SimilarityScopeKind>(props.scope ? scopeKindOf(props.scope) : 'problem');
const typed = ref(props.scope ? scopeValueOf(props.scope) : '');
/** The URL changed under the form (a link, the back button): the fields follow it. */
watch(
  () => props.scope,
  (scope) => {
    if (!scope) return;
    kind.value = scopeKindOf(scope);
    typed.value = scopeValueOf(scope);
  },
);

const kindOptions = computed(() => [
  { value: 'problem' as const, label: t('admin.similarity.scope.problem') },
  { value: 'contest' as const, label: t('admin.similarity.scope.contest') },
]);
const kindModel = computed<SimilarityScopeKind>({
  get: () => kind.value,
  set: (next) => (kind.value = next),
});

const submitView = () => {
  const value = typed.value.trim();
  if (!value) return;
  emit('view', kind.value === 'problem' ? { problem: value } : { contest: value });
};
</script>

<template>
  <Card
    :title="$t('admin.similarity.scope.heading')"
    :lead="$t('admin.similarity.scope.lead')"
    padding="md"
  >
    <form class="flex flex-wrap items-start gap-3" @submit.prevent="submitView">
      <SegmentedControl
        v-model="kindModel"
        :label="$t('admin.similarity.scope.kindLegend')"
        :options="kindOptions"
        size="sm"
        class="sm:mt-6"
      />
      <FormField
        class="min-w-60 flex-1"
        :label="
          kind === 'problem'
            ? $t('admin.similarity.scope.problemCode')
            : $t('admin.similarity.scope.contestKey')
        "
        :hint="scope ? $t('admin.similarity.scope.startHint') : undefined"
      >
        <TextInput v-model="typed" autocomplete="off" />
      </FormField>
      <AppButton type="submit" class="sm:mt-6">{{ $t('admin.similarity.scope.view') }}</AppButton>
    </form>
    <p v-if="!scope" class="mt-3 text-sm text-muted-foreground">
      {{ $t('admin.similarity.scope.noScope') }}
    </p>
  </Card>
</template>
