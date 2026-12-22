<script setup lang="ts">
/* eslint-disable vue/no-v-html -- backend-sanitized HTML, see the doc comment below */
// Formulas can be in any user content (posts, comments, announcements), not only statements.
import 'katex/dist/katex.min.css';
import { onMounted, ref, watch } from 'vue';
import { highlightMarkdownBlocks } from './markdown-code-highlight';
/**
 * The only way to show user-written HTML, which the backend must have sanitized.
 * Never place it in a shrink-to-fit parent: size containment would collapse it to zero width.
 */
const props = defineProps<{ html: string }>();
const root = ref<HTMLElement | null>(null);
/**
 * Every author link is marked user content for search engines; one that opens a new tab also gets
 * no handle on this page and sends no referrer.
 */
const markLinks = (container: HTMLElement) => {
  for (const link of container.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    link.relList.add('nofollow', 'ugc');
    if (link.hasAttribute('target')) link.relList.add('noopener', 'noreferrer');
  }
};
/**
 * After each render (`v-html` swaps the whole subtree when `html` changes): links are marked and
 * fenced code gets colours.
 */
const afterRender = () => {
  if (!root.value) return;
  markLinks(root.value);
  void highlightMarkdownBlocks(root.value);
};
onMounted(afterRender);
watch(() => props.html, afterRender, { flush: 'post' });
</script>

<template>
  <div ref="root" class="user-content" v-html="html" />
</template>
