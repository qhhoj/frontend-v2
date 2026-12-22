<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query';
import { computed, getCurrentInstance, nextTick, watch } from 'vue';
import { errorMessageKey } from '@/i18n/error-message';
import { useWaitingWhile } from '@/stores/use-waiting-while';
import InlineBit from './InlineBit.vue';
import SkeletonBlock from './SkeletonBlock.vue';
import AppButton from './ui/AppButton.vue';

const props = withDefaults(
  defineProps<{ loading: boolean; error: unknown; registersWait?: boolean }>(),
  {
    registersWait: true,
  },
);
defineEmits<{ retry: [] }>();
const queryCache = useQueryClient().getQueryCache();
/** A failed refetch keeps the query's data beside its error: that content, and text typed in it, stays on screen. */
const blockingError = computed(() => {
  if (!props.error) return null;
  const failed = queryCache.find({ predicate: (query) => query.state.error === props.error });
  return failed?.state.data === undefined ? props.error : null;
});
// `loading` is the query's isPending: first data only. Background refetches and kept data never register.
// `registersWait` is false for data beside a form the viewer can already use (the signup pickers): no Bit.
useWaitingWhile(() => props.loading && props.registersWait);
/**
 * transitions.dev 14 (skeleton reveal): content that replaces the skeleton fades in and un-blurs once. The skeleton and the content
 * never share a box (no wrapper: every caller's layout stays as it is), so the content's own elements get the recipe's
 * `t-skel-reveal` class for the one animation. Content that was there at mount, or a refetch, does not animate.
 */
const instance = getCurrentInstance();
watch(
  () => props.loading,
  async (loading, wasLoading) => {
    if (loading || !wasLoading) return;
    await nextTick();
    const tree = instance?.subTree;
    const end = tree?.anchor ?? null;
    for (let node = tree?.el?.nextSibling ?? null; node && node !== end; node = node.nextSibling) {
      if (!(node instanceof HTMLElement)) continue;
      node.classList.add('t-skel-reveal');
      node.addEventListener('animationend', () => node.classList.remove('t-skel-reveal'), {
        once: true,
      });
    }
  },
);
</script>

<template>
  <!-- `contents`: the skeleton lays out exactly as the content will, with no wrapper box of its own. The shell announces "loading" once. -->
  <div v-if="loading" class="contents" aria-hidden="true" data-testid="query-skeleton">
    <slot name="skeleton"><SkeletonBlock class="h-24 w-full" /></slot>
  </div>
  <div
    v-else-if="blockingError"
    role="alert"
    class="flex flex-wrap items-center justify-center gap-3 py-6 text-center"
  >
    <!-- The message beside it says what happened, so the sweating Bit is decoration. -->
    <InlineBit kind="sweat" data-testid="bit" />
    <span>{{ $t(errorMessageKey(blockingError)) }}</span>
    <AppButton @click="$emit('retry')">{{ $t('common.retry') }}</AppButton>
  </div>
  <slot v-else />
</template>
