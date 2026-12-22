import { watch } from 'vue';
import { useProfileQuery } from '@/features/account/profile.queries';
import { useSessionStore } from '@/stores/session.store';
import { parseAppearance } from '@/theme/appearance';
import { useAppearanceStore } from '@/theme/appearance.store';
import { forgetSentLook, isSupersededAnswer } from './use-appearance-choice';

/**
 * A signed-in viewer's saved look outranks the browser's, and signing out hands the browser's look
 * back. A loading or failed profile keeps the painted look. Call once, in the shell.
 */
export function useAccountAppearanceSync() {
  const appearance = useAppearanceStore();
  const session = useSessionStore();
  const { data } = useProfileQuery();
  watch(
    // A string, so a background refetch with the same value does not undo a slider being dragged.
    () =>
      [
        session.status,
        session.passwordChangeRequired,
        data.value ? JSON.stringify(data.value.appearance) : undefined,
      ] as const,
    ([status, passwordChangeRequired, saved]) => {
      if (status === 'unknown') return;
      if (status !== 'authenticated' || passwordChangeRequired) {
        forgetSentLook();
        return appearance.adopt(undefined);
      }
      if (saved === undefined) return; // loading or failed: keep what is painted
      const answer = parseAppearance(JSON.parse(saved));
      if (isSupersededAnswer(answer, appearance.look)) return;
      appearance.adopt(answer);
    },
    { immediate: true },
  );
}
