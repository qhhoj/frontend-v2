import { onBeforeUnmount } from 'vue';

/**
 * Asks crawlers to skip the page while it is open. The API's raw and download answers ask the same
 * with a header.
 */
export function useNoIndex() {
  const meta = document.createElement('meta');
  meta.name = 'robots';
  meta.content = 'noindex, nofollow';
  document.head.append(meta);
  onBeforeUnmount(() => meta.remove());
}
