<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { activate, resendActivation } from '@/api/auth.api';
import { ApiError } from '@/api/client';
import { translate } from '@/i18n';
import InlineBit from '@/components/InlineBit.vue';
import AppButton from '@/components/ui/AppButton.vue';
import SuccessCheck from '@/components/ui/SuccessCheck.vue';
import { useWaitingWhile } from '@/stores/use-waiting-while';
import type { BitKind } from '@/mascot/bit-frames';
import type { BitMood } from '@/mascot/bit-moods';
import { authErrorText } from './auth-errors';
import AuthLayout from './AuthLayout.vue';
import EmailLinkRequest from './EmailLinkRequest.vue';
import { AUTH_LINK } from './auth-link';
import { takeSignupReturnQuery } from './signup-return';
import { useNoReferrer } from './use-no-referrer';

type ActivationState = 'pending' | 'activated' | 'linkDead' | 'linkResent' | 'failed';
/** After a successful activation the address is replaced by this word, so a reload shows the success card and sends nothing. */
const DONE_KEY = 'done';
/**
 * The Activation board's cards per state: title, explanation (with the role it is announced with) and the Bit beside
 * it. The pending card has no badge; the done card shows a success check instead of a Bit (see the template).
 */
const CARDS: Record<
  ActivationState,
  { titleKey: string; leadKey?: string; leadRole?: 'status' | 'alert'; bit?: BitMood | BitKind }
> = {
  pending: { titleKey: 'pages.activate', leadKey: 'auth.activating' },
  activated: {
    titleKey: 'auth.activation.doneTitle',
    leadKey: 'auth.activation.doneLead',
    leadRole: 'status',
  },
  linkDead: {
    titleKey: 'auth.activation.deadTitle',
    leadKey: 'auth.activation.deadLead',
    leadRole: 'alert',
    bit: 'sweat',
  },
  linkResent: { titleKey: 'auth.inbox.title', bit: 'envelope' },
  failed: { titleKey: 'pages.activate', leadRole: 'alert', bit: 'sweat' },
};

// Set before the activation request below (onMounted), so that request already carries no Referer.
useNoReferrer();
const route = useRoute();
const router = useRouter();
const state = ref<ActivationState>(route.params.key === DONE_KEY ? 'activated' : 'pending');
/** The path the user registered from, so the sign-in after activation lands there (taken once, see `signup-return.ts`). */
const returnQuery = ref(state.value === 'activated' ? takeSignupReturnQuery() : {});
/**
 * How activation left the signup password: `sent` (voided, reset link mailed), `required` (voided, no mail) or none.
 * It rides in the done address's `reset` query, so a reload shows the same card.
 */
type ResetOutcome = 'sent' | 'required';
const resetOutcome = ref<ResetOutcome | undefined>(
  route.query.reset === 'sent' || route.query.reset === 'required' ? route.query.reset : undefined,
);
/** The signup password was voided: the account sets a new one through a reset link, not by signing in. */
const passwordVoided = computed(() => resetOutcome.value !== undefined);
const card = computed(() => {
  if (state.value !== 'activated' || !resetOutcome.value) return CARDS[state.value];
  const leadKey =
    resetOutcome.value === 'sent'
      ? 'auth.activation.resetLead'
      : 'auth.activation.resetRequestLead';
  return { ...CARDS.activated, leadKey };
});
const errorText = ref<string | null>(null);
/** A failed card's explanation is the error itself, announced as an alert. */
const lead = computed(() => {
  if (state.value === 'failed') return errorText.value ?? undefined;
  return card.value.leadKey ? translate(card.value.leadKey) : undefined;
});
const asksForEmail = computed(() => state.value === 'linkDead' || state.value === 'linkResent');
// The page shows nothing until the key is checked, so it is waiting on first data: the shell announces it and walks the Bits.
useWaitingWhile(() => state.value === 'pending');

/** An expired or used key is not a failure to retry: the page offers a new link instead. */
/** A failure other than a dead link (a throttled or dropped request) keeps the key, so the viewer can try again. */
function showFailure(caught: unknown) {
  const linkDead = caught instanceof ApiError && caught.code === 'invalid_token';
  if (linkDead) {
    errorText.value = null;
    state.value = 'linkDead';
    return;
  }
  errorText.value = authErrorText(caught);
  state.value = 'failed';
}

async function activateKey() {
  try {
    const result = await activate(String(route.params.key));
    if (result.passwordVoided) resetOutcome.value = result.passwordResetSent ? 'sent' : 'required';
  } catch (caught) {
    showFailure(caught);
    return;
  }
  state.value = 'activated';
  returnQuery.value = takeSignupReturnQuery();
  // The used key does not stay in the address bar or the history (same page instance, no reload).
  await router.replace({
    name: 'activate',
    params: { key: DONE_KEY },
    query: resetOutcome.value ? { reset: resetOutcome.value } : {},
  });
}

function retryActivation() {
  state.value = 'pending';
  void activateKey();
}

onMounted(() => {
  if (state.value === 'pending') void activateKey();
});
</script>

<template>
  <AuthLayout
    :title="$t(card.titleKey)"
    :lead="lead"
    :lead-role="card.leadRole"
    :centered="state === 'activated' || card.bit !== undefined"
  >
    <template v-if="state === 'activated'" #badge>
      <SuccessCheck size="lg" class="self-center" />
    </template>
    <template v-else-if="card.bit" #badge>
      <InlineBit :kind="card.bit" class="self-center" />
    </template>
    <AppButton
      v-if="state === 'activated'"
      tone="primary"
      block
      :to="{ name: passwordVoided ? 'forgot-password' : 'login', query: returnQuery }"
      >{{ $t(passwordVoided ? 'auth.activation.setPassword' : 'auth.submitLogin') }}</AppButton
    >
    <EmailLinkRequest
      v-else-if="asksForEmail"
      :send="resendActivation"
      :submit-text="$t('auth.resend.send')"
      @sent="state = 'linkResent'"
    >
      <template #sent="{ email }">
        <p>{{ $t('auth.resend.sent', { email }) }}</p>
      </template>
    </EmailLinkRequest>
    <AppButton v-else-if="state === 'failed'" tone="primary" block @click="retryActivation">
      {{ $t('common.retry') }}
    </AppButton>
    <p v-if="state !== 'activated'" class="text-center text-sm">
      <RouterLink :to="{ name: 'login', query: returnQuery }" :class="AUTH_LINK">{{
        $t('auth.backToLogin')
      }}</RouterLink>
    </p>
  </AuthLayout>
</template>
