<script setup lang="ts">
import { computed } from 'vue';
import type { RuntimeJudge } from '@/api/types/runtimes';
import ProgressBar from '@/components/ui/ProgressBar.vue';
import { uptimeSince } from './runtimes-model';

/**
 * One judge as a row of the judges card: the online dot and name, then load, ping and uptime. An
 * offline judge is asleep, not broken: plain words, never a warning colour.
 */
const props = defineProps<{ judge: RuntimeJudge; now: number }>();
const uptime = computed(() =>
  props.judge.startedAt ? uptimeSince(props.judge.startedAt, props.now) : null,
);
</script>

<template>
  <li
    :data-testid="`judge-card-${judge.name}`"
    class="flex flex-wrap items-center gap-x-6 gap-y-2 py-3 first:pt-0 last:pb-0"
  >
    <div class="flex min-w-40 flex-1 items-center gap-2.5">
      <span
        aria-hidden="true"
        class="size-2.5 shrink-0 rounded-pill"
        :class="judge.online ? 'bg-positive' : 'bg-border-strong'"
      />
      <h3 class="min-w-0 text-base font-semibold [overflow-wrap:anywhere]">{{ judge.name }}</h3>
      <span class="text-sm" :class="judge.online ? 'text-positive' : 'text-muted-foreground'">{{
        judge.online ? $t('runtimes.online') : $t('runtimes.offline')
      }}</span>
    </div>
    <template v-if="judge.online">
      <div class="flex min-w-40 flex-1 items-center gap-3 text-sm">
        <span class="whitespace-nowrap">{{
          $t('runtimes.load', { busy: judge.busy, slots: judge.slots })
        }}</span>
        <ProgressBar
          :value="judge.busy"
          :max="judge.slots"
          :label="$t('runtimes.loadLabel')"
          class="min-w-16 flex-1"
        />
      </div>
      <dl class="m-0 flex items-center gap-x-5 text-sm">
        <div class="flex gap-1.5">
          <dt class="text-muted-foreground">{{ $t('runtimes.ping') }}</dt>
          <dd class="m-0 font-mono font-semibold tabular-nums">
            {{ judge.pingMs === null ? '—' : `${judge.pingMs} ms` }}
          </dd>
        </div>
        <div v-if="uptime" class="flex gap-1.5">
          <dt class="text-muted-foreground">{{ $t('runtimes.uptime') }}</dt>
          <dd class="m-0 font-semibold">
            {{ $t(`runtimes.uptimeUnit.${uptime.unit}`, uptime.count) }}
          </dd>
        </div>
      </dl>
    </template>
    <p v-else class="min-w-40 flex-[2] text-sm text-muted-foreground">
      {{ $t('runtimes.asleep') }}
    </p>
  </li>
</template>
