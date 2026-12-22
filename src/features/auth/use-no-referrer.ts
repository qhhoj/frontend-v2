import { onBeforeUnmount } from 'vue';

/** The browser default, in force when no referrer meta exists. */
const DEFAULT_POLICY = 'strict-origin-when-cross-origin';

/**
 * Stops `Referer` from leaking a credential in the page address. Call in `setup`, not on mount,
 * because child components send requests before the parent mounts.
 */
export function useNoReferrer() {
  const existing = document.head.querySelector<HTMLMetaElement>('meta[name="referrer"]');
  const policy = existing ?? document.createElement('meta');
  const previous = existing?.content ?? DEFAULT_POLICY;
  policy.name = 'referrer';
  policy.content = 'no-referrer';
  if (!existing) document.head.append(policy);
  onBeforeUnmount(() => {
    // Removing a referrer meta does not reset the document's policy, so the previous one is written back first.
    policy.content = previous;
    if (!existing) policy.remove();
  });
}
