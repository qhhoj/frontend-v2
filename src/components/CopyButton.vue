<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { Check, Copy } from '@lucide/vue';
import { buttonClasses } from '@/components/ui/button-classes';
import TextSwap from '@/components/ui/TextSwap.vue';
import { COPIED_FEEDBACK_MS, clipboardAvailable, copyText } from '@/lib/clipboard';

/**
 * A secondary button; its copy icon swaps to a check (transitions.dev 09) and "Đã sao chép" swaps
 * in (04). `iconOnlyOnPhone` drops the visible word below `sm`; the label stays for assistive tech.
 */
const props = defineProps<{ text: string; label: string; iconOnlyOnPhone?: boolean }>();
const copied = ref(false);
const BUTTON = buttonClasses({ tone: 'secondary' });
let resetTimer: ReturnType<typeof setTimeout> | undefined;

async function copy() {
  if (!(await copyText(props.text))) return;
  copied.value = true;
  clearTimeout(resetTimer);
  resetTimer = setTimeout(() => (copied.value = false), COPIED_FEEDBACK_MS);
}

onBeforeUnmount(() => clearTimeout(resetTimer));
</script>

<template>
  <span v-if="clipboardAvailable()" class="inline-flex items-center gap-2">
    <button type="button" :class="BUTTON" :aria-label="label" @click="copy">
      <!-- transitions.dev 09: both icons stay in one grid cell and cross-fade with blur and scale. -->
      <span class="t-icon-swap" :data-state="copied ? 'b' : 'a'" aria-hidden="true">
        <Copy class="t-icon size-4" data-icon="a" />
        <Check class="t-icon size-4 text-positive" data-icon="b" />
      </span>
      <span :class="{ 'max-sm:sr-only': iconOnlyOnPhone }">{{ $t('common.copy') }}</span>
    </button>
    <span class="text-sm text-muted-foreground" aria-live="polite"
      ><TextSwap :text="copied ? $t('common.copied') : ''"
    /></span>
  </span>
</template>
