import { VUE_QUERY_CLIENT } from '@tanstack/vue-query';
import type { QueryClient } from '@tanstack/vue-query';
import { flushPromises } from '@vue/test-utils';
import { expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { ApiError } from '@/api/client';
import * as api from '@/api/comments.api';
import { mountComponent } from '@/test/mount';
import CommentsSection from './CommentsSection.vue';
import { commentPageKey } from './comments.queries';

it('keeps the loaded comments when a refresh is refused', async () => {
  const loaded = {
    comments: [],
    truncatedThreads: [],
    pagination: { page: 1, pageSize: 20, total: 0 },
    pageLocked: false,
    postBlock: null,
  } as unknown as Awaited<ReturnType<typeof api.fetchCommentPage>>;
  const read = vi.spyOn(api, 'fetchCommentPage').mockResolvedValueOnce(loaded);
  const Section = defineComponent(
    () => () => h(CommentsSection, { type: 'problem', pageKey: 'aplusb' } as never),
  );
  const wrapper = mountComponent(Section);
  await flushPromises();
  const before = wrapper.text();
  read.mockRejectedValue(new ApiError('forbidden', 403, ''));
  const provides = (wrapper.vm.$ as unknown as { appContext: { provides: object } }).appContext
    .provides as Record<string, QueryClient>;
  await provides[VUE_QUERY_CLIENT]!.invalidateQueries({
    queryKey: commentPageKey('problem', 'aplusb'),
  });
  await flushPromises();
  expect(read).toHaveBeenCalledTimes(2);
  expect(wrapper.text()).toBe(before);
});
