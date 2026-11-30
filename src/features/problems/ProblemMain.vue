<script setup lang="ts">
import { computed } from 'vue';
import type { ProblemDetail } from '@/api/types/problems';
import Card from '@/components/ui/Card.vue';
import Chip from '@/components/ui/Chip.vue';
import UserName from '@/components/UserName.vue';
import CommentsSection from '@/features/comments/CommentsSection.vue';
import { tagToneOf } from '@/lib/tag-tone';
import EditorialTab from './EditorialTab.vue';
import NoStatement from './NoStatement.vue';
import PdfStatement from './PdfStatement.vue';
import StatementBody from './StatementBody.vue';
import StatementNote from './StatementNote.vue';
import { hasNoStatement } from './statement-presence';
import { problemPanelId } from './problem-layout';
import { UNCATEGORIZED_TYPE_NAME, problemTypeLabel } from './problem-type-label';

const DEFAULT_TAB = 'statement';
/**
 * The main column of a problem: the statement card (the statement, its authors and the problem types), the comments, and
 * the editorial panel (mounted only while its tab is selected, so the request is lazy). The tabs themselves sit in the header.
 */
const props = defineProps<{
  problem: ProblemDetail;
  tab: string;
  tabCount: number;
  hasEditorial: boolean;
}>();
defineEmits<{ gone: [] }>();
/** The catch-all type says nothing (the group chip in the header already shows the kind), so only named types are listed. */
const types = computed(() =>
  props.problem.types.filter((type) => type.name !== UNCATEGORIZED_TYPE_NAME),
);
</script>

<template>
  <Card
    v-if="tab === DEFAULT_TAB"
    as="div"
    padding="lg"
    data-testid="statement-card"
    class="min-w-0"
  >
    <div
      :id="problemPanelId(DEFAULT_TAB)"
      :role="tabCount > 1 ? 'tabpanel' : undefined"
      :aria-labelledby="tabCount > 1 ? `${problemPanelId(DEFAULT_TAB)}-tab` : undefined"
      tabindex="0"
      class="flex flex-col gap-4"
    >
      <StatementNote v-if="!problem.translated && !problem.pdfStatementUrl" />
      <PdfStatement
        v-if="problem.pdfStatementUrl"
        :problem="problem"
        :url="problem.pdfStatementUrl"
        :untranslated="!problem.translated"
      />
      <NoStatement
        v-if="hasNoStatement(problem)"
        :code="problem.code"
        :can-edit="problem.canEdit"
      />
      <StatementBody v-else :html="problem.descriptionHtml" />
      <div
        v-if="problem.authors.length || types.length"
        class="flex flex-col gap-2 border-t border-border pt-4"
      >
        <p v-if="problem.authors.length" class="text-sm text-muted-foreground">
          {{ $t('problem.authors') }}
          <template v-for="(author, index) in problem.authors" :key="author.id"
            ><template v-if="index">, </template
            ><UserName :username="author.username" :rating="author.rating"
          /></template>
        </p>
        <ul
          v-if="types.length"
          id="problem-types"
          :aria-label="$t('problems.columns.types')"
          class="m-0 flex list-none flex-wrap gap-1.5 p-0"
        >
          <li v-for="type in types" :key="type.id">
            <Chip :tone="tagToneOf(type.name)">{{ problemTypeLabel(type) }}</Chip>
          </li>
        </ul>
      </div>
    </div>
  </Card>
  <div
    v-else-if="tabCount > 1"
    :id="problemPanelId(DEFAULT_TAB)"
    role="tabpanel"
    :aria-labelledby="`${problemPanelId(DEFAULT_TAB)}-tab`"
    hidden
  />
  <CommentsSection
    v-if="tab === DEFAULT_TAB"
    type="problem"
    :page-key="problem.code"
    :contest-key="problem.contest?.contestKey ?? null"
    placeholder-key="comments.composer.problemPlaceholder"
    fold-when-empty
  />
  <div
    v-if="hasEditorial"
    :id="problemPanelId('editorial')"
    role="tabpanel"
    :aria-labelledby="`${problemPanelId('editorial')}-tab`"
    :hidden="tab !== 'editorial'"
    :tabindex="tab === 'editorial' ? 0 : undefined"
  >
    <EditorialTab v-if="tab === 'editorial'" :code="problem.code" @gone="$emit('gone')" />
  </div>
</template>
