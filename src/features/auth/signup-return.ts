import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { safeRedirect } from '@/router/safe-redirect';
import { returnNote } from './return-note';

/** The activation mail may be opened in another tab or hours later: kept per browser, for a day. */
const note = returnNote('qhhoj.signup-return', 24 * 60 * 60_000);

/**
 * `{ redirect }` for a link between the sign-in pages, or `{}`: only a same-origin path
 * (`safeRedirect`) is carried on.
 */
export function useReturnQuery() {
  const route = useRoute();
  return computed(() => {
    const redirect = safeRedirect(route.query.redirect);
    return redirect === '/' ? {} : { redirect };
  });
}

/** Keeps the path a new user was sent from, for the sign-in that follows activation. */
export const rememberSignupReturn = note.keep;

/** `{ redirect }` for the post-activation login, or `{}` when nothing fresh was kept. Taken once. */
export function takeSignupReturnQuery(): { redirect?: string } {
  const redirect = note.take();
  return redirect ? { redirect } : {};
}
