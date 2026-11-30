<script setup lang="ts">
import { ChevronDown, ChevronUp } from 'lucide-vue-next';
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { useMotionAllowed } from '@/lib/use-motion-allowed';
import type { VoteResponse, VoteScore } from '@/api/types/votes';
import { useVote } from '@/features/vote/use-vote';

/** Up/down arrows and the score between; `canVote` false (anonymous, own text) keeps them visible but inert. */
const props = withDefaults(
  defineProps<{
    score: number;
    viewerVote: VoteScore;
    canVote: boolean;
    send: (score: VoteScore) => Promise<VoteResponse>;
    orientation?: 'column' | 'row';
    /** Why `canVote` is false: the arrows' tooltip (a page may also say it in words beside the control). */
    disabledReason?: string;
  }>(),
  { orientation: 'column', disabledReason: undefined },
);
const emit = defineEmits<{ voted: [] }>();
const vote = useVote(
  () => ({ score: props.score, viewerVote: props.viewerVote }),
  (score) => props.send(score),
);
const press = async (pressed: 1 | -1) => {
  if (!props.canVote || vote.isPending.value) return;
  if (await vote.cast(pressed)) emit('voted');
};
/**
 * transitions.dev 23 (like button) on the up-vote: when the viewer's vote turns on, the arrow pops once and eight small dots fly out
 * of it. Only on the way in (taking the vote back or voting down shows nothing), once per vote, and never under reduced motion or
 * in low-power mode.
 */
const motion = useMotionAllowed();
const burst = ref(false);
const particles = ref<Record<string, string>[]>([]);
let burstTimer: ReturnType<typeof setTimeout> | undefined;
const PARTICLES = 8;
const BURST_MS = 800;
const sprinkle = () =>
  Array.from({ length: PARTICLES }, (_unused, index) => {
    const angle = ((index + Math.random() * 0.5) / PARTICLES) * Math.PI * 2;
    const reach = 18 + Math.random() * 8;
    return {
      '--px': `${(Math.cos(angle) * reach).toFixed(1)}px`,
      '--py': `${(Math.sin(angle) * reach).toFixed(1)}px`,
      '--pdelay': `${Math.round(Math.random() * 40)}ms`,
      '--psize': (0.8 + Math.random() * 0.8).toFixed(2),
    };
  });
watch(
  () => vote.viewerVote.value,
  async (now, before) => {
    if (now !== 1 || before === 1 || !motion.value) return;
    clearTimeout(burstTimer);
    particles.value = sprinkle();
    burst.value = false;
    await nextTick();
    burst.value = true;
    burstTimer = setTimeout(() => (burst.value = false), BURST_MS);
  },
);
onBeforeUnmount(() => clearTimeout(burstTimer));
const ARROW =
  'inline-flex size-11 items-center justify-center rounded-full hover:bg-accent aria-disabled:cursor-not-allowed aria-disabled:hover:bg-transparent aria-pressed:bg-primary-soft aria-pressed:text-primary-soft-foreground';
</script>

<template>
  <div class="flex flex-col items-center gap-1">
    <div
      class="flex items-center gap-0.5"
      :class="orientation === 'column' ? 'flex-col' : 'flex-row'"
    >
      <button
        type="button"
        :aria-label="$t('vote.up')"
        :aria-pressed="vote.viewerVote.value === 1"
        :aria-disabled="canVote ? undefined : 'true'"
        :title="canVote ? undefined : disabledReason"
        :class="[ARROW, 't-like relative', burst && 'is-bursting']"
        @click="press(1)"
      >
        <span class="t-like-icon"><ChevronUp aria-hidden="true" class="size-5" /></span>
        <span aria-hidden="true" class="t-like-particles text-primary">
          <i v-for="(style, index) in particles" :key="index" :style="style" />
        </span>
      </button>
      <span
        data-testid="vote-score"
        class="min-w-8 text-center font-mono font-semibold tabular-nums"
      >
        {{ vote.score.value }}
      </span>
      <button
        type="button"
        :aria-label="$t('vote.down')"
        :aria-pressed="vote.viewerVote.value === -1"
        :aria-disabled="canVote ? undefined : 'true'"
        :title="canVote ? undefined : disabledReason"
        :class="ARROW"
        @click="press(-1)"
      >
        <ChevronDown aria-hidden="true" class="size-5" />
      </button>
    </div>
    <p
      v-if="vote.errorKey.value"
      role="alert"
      class="max-w-40 text-center text-caption leading-4 text-destructive"
    >
      {{ $t(vote.errorKey.value) }}
    </p>
  </div>
</template>
