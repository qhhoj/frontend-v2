<script setup lang="ts">
import { checked } from '../../ui/use-row-selection';
import { ArrowDown, ArrowUp, SlidersHorizontal, X } from 'lucide-vue-next';
import { ref } from 'vue';
import Drawer from '@/components/ui/Drawer.vue';
import Chip from '@/components/ui/Chip.vue';
import IconButton from '@/components/ui/IconButton.vue';
import { INPUT, iconButtonClass } from '../../ui/controls';
import { numberBoxValue } from '../../ui/form/number-box';
import type { ProblemRow } from './contest-problems';

/**
 * One problem of the contest order: its label, points, flags, and its points and order, with
 * select, move and remove. Partial scoring, pretest, output cut and submission cap are the row's options, in a drawer
 * ("Tùy chọn") with a chip under the name for each one set. Below `md` the row turns into a card.
 */
const row = defineModel<ProblemRow>({ required: true });
const props = defineProps<{
  label: string;
  issue?: string;
  position: number;
  count: number;
  isSelected: boolean;
}>();
const emit = defineEmits<{
  move: [delta: -1 | 1];
  moveTo: [position: number];
  remove: [];
  select: [isOn: boolean];
}>();
/** A position typed out of range is clamped by the list; an empty or non-number box does nothing. */
function commitPosition(event: Event) {
  const input = event.target as HTMLInputElement;
  const typed = Number.parseInt(input.value, 10);
  if (Number.isInteger(typed) && typed !== props.position) emit('moveTo', typed);
  input.value = String(props.position);
}
const isOptionsOpen = ref(false);
const CELL = 'px-2 py-3 max-md:p-0';
const CAPTION = 'block text-caption leading-4 text-muted-foreground md:hidden';
const ICON_BUTTON = iconButtonClass('ghost', 'sm');
</script>

<template>
  <tr
    class="border-t border-border align-top max-md:grid max-md:grid-cols-2 max-md:gap-3 max-md:py-4 max-sm:grid-cols-1"
  >
    <td :class="CELL" class="max-md:col-span-full">
      <div class="flex items-start gap-3">
        <input
          type="checkbox"
          class="mt-0.5 size-4 shrink-0 accent-primary"
          :checked="isSelected"
          :aria-label="$t('admin.contests.bulk.selectRow', { name: row.code })"
          @change="emit('select', checked($event))"
        />
        <span class="font-semibold">{{ label }}</span>
        <div class="min-w-0 md:hidden">
          <div class="font-semibold">{{ row.name }}</div>
          <div class="font-mono text-caption leading-4 text-muted-foreground">{{ row.code }}</div>
        </div>
      </div>
    </td>
    <td :class="CELL" class="max-md:col-span-full">
      <div class="max-md:hidden">
        <div class="font-semibold">{{ row.name }}</div>
        <div data-testid="code" class="font-mono text-caption leading-4 text-muted-foreground">
          {{ row.code }}
        </div>
      </div>

      <div
        v-if="
          row.partial || row.isPretested || row.outputPrefix !== null || row.maxSubmissions !== null
        "
        class="mt-1 flex flex-wrap gap-1"
        data-testid="contest-problem-options-summary"
      >
        <Chip v-if="row.partial" size="sm">{{
          $t('admin.contests.problems.columns.partial')
        }}</Chip>
        <Chip v-if="row.isPretested" size="sm">{{
          $t('admin.contests.problems.columns.pretest')
        }}</Chip>
        <Chip v-if="row.outputPrefix !== null" size="sm">
          {{ $t('admin.contests.problems.columns.prefix') }} {{ row.outputPrefix }}
        </Chip>
        <Chip v-if="row.maxSubmissions !== null" size="sm">
          {{ $t('admin.contests.problems.columns.maxSubmissions') }} {{ row.maxSubmissions }}
        </Chip>
      </div>
      <p v-if="issue" class="text-sm text-destructive">{{ issue }}</p>
    </td>
    <td :class="CELL">
      <span :class="CAPTION">{{ $t('admin.contests.problems.columns.points') }}</span>
      <input
        v-model.number="row.points"
        type="number"
        min="0"
        :aria-label="$t('admin.contests.problems.pointsFor', { code: row.code })"
        :class="INPUT"
        class="md:w-24 md:min-w-20"
      />
    </td>
    <td :class="CELL" class="max-md:col-span-full">
      <div class="flex items-center gap-1">
        <input
          :value="position"
          type="number"
          min="1"
          :max="count"
          :aria-label="$t('admin.contests.problems.positionFor', { code: row.code })"
          :class="INPUT"
          class="max-w-16 shrink-0"
          @change="commitPosition"
          @keydown.enter.prevent="commitPosition"
        />
        <button
          type="button"
          :class="ICON_BUTTON"
          :aria-label="$t('admin.contests.problems.moveUp', { code: row.code })"
          :disabled="position === 1"
          @click="emit('move', -1)"
        >
          <ArrowUp aria-hidden="true" class="size-4" />
        </button>
        <button
          type="button"
          :class="ICON_BUTTON"
          :aria-label="$t('admin.contests.problems.moveDown', { code: row.code })"
          :disabled="position === count"
          @click="emit('move', 1)"
        >
          <ArrowDown aria-hidden="true" class="size-4" />
        </button>
        <IconButton
          size="sm"
          :label="$t('admin.contests.problems.optionsFor', { code: row.code })"
          :aria-expanded="isOptionsOpen"
          data-testid="contest-problem-options"
          @click="isOptionsOpen = true"
        >
          <SlidersHorizontal aria-hidden="true" />
        </IconButton>
        <button
          type="button"
          :class="ICON_BUTTON"
          :aria-label="$t('admin.contests.problems.remove', { code: row.code })"
          @click="emit('remove')"
        >
          <X aria-hidden="true" class="size-4" />
        </button>
      </div>
      <Drawer
        v-model:visible="isOptionsOpen"
        size="sm"
        :title="$t('admin.contests.problems.options')"
        :subtitle="`${label} · ${row.name}`"
      >
        <div class="flex flex-col gap-5">
          <label class="flex items-start gap-3 text-sm">
            <input
              v-model="row.partial"
              type="checkbox"
              class="mt-0.5 size-4 accent-primary"
              :aria-label="$t('admin.contests.problems.partialFor', { code: row.code })"
            />
            <span class="flex flex-col">
              <span class="font-semibold">{{ $t('admin.contests.problems.columns.partial') }}</span>
              <span class="text-muted-foreground">{{
                $t('admin.contests.problems.partialHint')
              }}</span>
            </span>
          </label>
          <label class="flex items-start gap-3 text-sm">
            <input
              v-model="row.isPretested"
              type="checkbox"
              class="mt-0.5 size-4 accent-primary"
              :aria-label="$t('admin.contests.problems.pretestFor', { code: row.code })"
            />
            <span class="flex flex-col">
              <span class="font-semibold">{{ $t('admin.contests.problems.columns.pretest') }}</span>
              <span class="text-muted-foreground">{{
                $t('admin.contests.problems.pretestHint')
              }}</span>
            </span>
          </label>
          <label class="flex flex-col gap-1.5 text-sm">
            <span class="font-semibold">{{ $t('admin.contests.problems.columns.prefix') }}</span>
            <input
              :value="row.outputPrefix ?? ''"
              type="number"
              min="0"
              :placeholder="$t('admin.contests.problems.prefixDefault')"
              :aria-label="$t('admin.contests.problems.prefixFor', { code: row.code })"
              :class="INPUT"
              @input="row.outputPrefix = numberBoxValue($event)"
            />
            <span class="text-caption text-muted-foreground">{{
              $t('admin.contests.problems.prefixLine')
            }}</span>
          </label>
          <label class="flex flex-col gap-1.5 text-sm">
            <span class="font-semibold">{{
              $t('admin.contests.problems.columns.maxSubmissions')
            }}</span>
            <input
              :value="row.maxSubmissions ?? ''"
              type="number"
              min="1"
              :placeholder="$t('admin.contests.problems.maxNone')"
              :aria-label="$t('admin.contests.problems.maxFor', { code: row.code })"
              :class="INPUT"
              @input="row.maxSubmissions = numberBoxValue($event)"
            />
          </label>
        </div>
      </Drawer>
    </td>
  </tr>
</template>
