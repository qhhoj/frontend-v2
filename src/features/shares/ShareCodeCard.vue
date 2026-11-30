<script setup lang="ts">
import { Download, ExternalLink } from 'lucide-vue-next';
import { computed, ref, watchEffect } from 'vue';
import { API_BASE } from '@/api/client';
import type { ShareView } from '@/api/types/shares';
import CopyButton from '@/components/CopyButton.vue';
import LanguageLabel from '@/components/language/LanguageLabel.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Card from '@/components/ui/Card.vue';
import { aceForSubmissionKey } from '@/components/code-language-keys';
import { showCode } from '@/components/code-highlight';
import { formatFileSize } from '@/lib/format';
import { normalizeNewlines, sourceLineCount } from '@/lib/source';

/**
 * The code of a share: line numbers on the left, the highlighted text (plain first, coloured once the language's parser has
 * loaded). The card header holds the file's facts and the three things to do with it (raw, download, copy).
 */
const props = defineProps<{ share: ShareView }>();
const source = computed(() => normalizeNewlines(props.share.source));
const block = ref<HTMLElement | null>(null);
watchEffect(() => {
  const ace = aceForSubmissionKey(props.share.language.key);
  if (block.value) void showCode(block.value, source.value, ace);
});
/** One text node for the whole gutter, so a 65 536-line source adds one element, not thousands. */
const lineNumbers = computed(() =>
  Array.from({ length: sourceLineCount(source.value) }, (_unused, index) => index + 1).join('\n'),
);
const base = computed(() => `${API_BASE}/shares/${encodeURIComponent(props.share.code)}`);
const sizeText = computed(() => {
  const bytes = new TextEncoder().encode(source.value).length;
  return bytes < 1024 ? `${bytes} B` : formatFileSize(bytes);
});
</script>

<template>
  <Card as="div" class="min-w-0 overflow-hidden rounded-card">
    <header
      class="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 pt-5 pb-3 sm:px-6"
    >
      <div class="min-w-0">
        <h2 class="section-title">{{ $t('share.code.title') }}</h2>
        <p class="mt-1 font-mono text-caption text-muted-foreground" data-testid="source-file-bar">
          <template v-if="share.filename">{{ share.filename }} · </template
          ><LanguageLabel :language="share.language" /> ·
          {{ $t('submission.source.lines', { count: sourceLineCount(source) }) }} · {{ sizeText }}
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <template v-if="share.filename">
          <AppButton
            data-testid="source-raw"
            :href="`${base}/raw`"
            target="_blank"
            rel="noopener"
            :aria-label="$t('submission.source.raw')"
            :title="$t('submission.source.rawHint')"
          >
            <template #icon><ExternalLink aria-hidden="true" class="size-4" /></template>
            <span class="max-sm:sr-only">{{ $t('submission.source.rawShort') }}</span>
          </AppButton>
          <AppButton
            data-testid="source-download"
            :href="`${base}/download`"
            :download="share.filename"
            :aria-label="$t('submission.source.download')"
          >
            <template #icon><Download aria-hidden="true" class="size-4" /></template>
            <span class="max-sm:sr-only">{{ $t('submission.source.downloadShort') }}</span>
          </AppButton>
        </template>
        <CopyButton :text="source" :label="$t('submission.source.copy')" icon-only-on-phone />
      </div>
    </header>
    <div
      tabindex="0"
      role="region"
      :aria-label="$t('share.code.title')"
      class="flex max-h-[75dvh] overflow-auto bg-muted py-4 font-mono text-meta leading-relaxed focus-visible:-outline-offset-2"
    >
      <pre
        aria-hidden="true"
        class="shrink-0 pr-4 pl-6 text-right text-muted-foreground select-none"
        >{{ lineNumbers }}</pre>
      <pre ref="block" class="pr-6"></pre>
    </div>
  </Card>
</template>
