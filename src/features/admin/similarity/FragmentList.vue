<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import Chip from '@/components/ui/Chip.vue';
import PageSection from '@/components/ui/PageSection.vue';
import type { SimilarityFragment } from '@/api/types/similarity';

/** The matching stretches as a wrap of toggle chips: one press scrolls both panes to that stretch. */
defineProps<{ fragments: SimilarityFragment[]; activeIndex: number | null }>();
const emit = defineEmits<{ select: [index: number] }>();

const { t } = useI18n();
/** The lines of one fragment on the left side, inclusive. */
const linesOf = (fragment: SimilarityFragment) => fragment.leftEnd - fragment.leftStart + 1;
const itemText = (fragment: SimilarityFragment, index: number) =>
  t('admin.similarity.pair.fragments.item', {
    index: index + 1,
    leftStart: fragment.leftStart,
    leftEnd: fragment.leftEnd,
    rightStart: fragment.rightStart,
    rightEnd: fragment.rightEnd,
    lines: linesOf(fragment),
  });
</script>

<template>
  <PageSection :title="$t('admin.similarity.pair.fragments.heading')" :count="fragments.length">
    <p class="m-0 -mt-2 text-sm text-muted-foreground">
      {{ $t('admin.similarity.pair.fragments.scrolls') }}
    </p>
    <ol class="m-0 flex list-none flex-wrap gap-2 p-0">
      <li v-for="(fragment, index) in fragments" :key="index">
        <Chip
          size="md"
          class="font-mono"
          :pressed="activeIndex === index"
          @click="emit('select', index)"
        >
          {{ itemText(fragment, index) }}
        </Chip>
      </li>
    </ol>
  </PageSection>
</template>
