<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query';
import { computed, nextTick, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import type { RulesAcceptance } from '@/api/contests.api';
import { ApiError } from '@/api/client';
import type { ContestDetail, CurrentParticipation } from '@/api/types/contests';
import InlineBit from '@/components/InlineBit.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Chip from '@/components/ui/Chip.vue';
import { translate } from '@/i18n';
import { errorMessageKey } from '@/i18n/error-message';
import { spanMessage } from '@/lib/contest-time';
import { formatClock } from '@/lib/format-date';
import { useNow } from '@/lib/use-now';
import { safeRedirect } from '@/router/safe-redirect';
import { useSessionStore } from '@/stores/session.store';
import AccessCodeDialog from './AccessCodeDialog.vue';
import { actionFactsOf, commandOf, contestAction, signInLabelKey } from './contest-action';
import type { ContestActionKind } from './contest-action';
import { participationKind } from './bar/current-contest';
import type { ParticipationKind } from './bar/current-contest';
import ContestRulesDialog from './ContestRulesDialog.vue';
import ContestStartDialog from './ContestStartDialog.vue';
import ContestSwitchDialog from './ContestSwitchDialog.vue';
import InContestStatus from './InContestStatus.vue';
import { acceptanceOf, hasRules, needsRulesAcceptance } from './join-rules';
import type { ParticipationRefusal } from './participation-refusal';
import { useParticipation } from './use-participation';

/** The list or a stale detail may not know the contest needs a code: the backend's answer opens the dialog instead. */
const ACCESS_CODE_REQUIRED: ParticipationRefusal = 'access_code_required';
/** A stale detail may not know the contest has rules now: the backend's refusal opens the rules dialog instead. */
const RULES_NOT_ACCEPTED: ParticipationRefusal = 'rules_not_accepted';
/** The rules were saved after the dialog opened: the dialog stays open on the new text and the viewer reads it again. */
const RULES_CHANGED: ParticipationRefusal = 'rules_changed';
/** The text each kind shows: a button label, or the notice itself when the kind has no request. Exhaustive, so a new kind fails to compile here. */
const TEXT_KEYS: Record<ContestActionKind, string> = {
  signIn: 'contests.actions.signIn',
  join: 'contests.actions.join',
  rejoin: 'contests.actions.rejoin',
  register: 'contests.actions.register',
  registered: 'contests.actions.opensAt',
  spectate: 'contests.actions.spectate',
  virtual: 'contests.actions.virtual',
  leave: 'contests.actions.leave',
  finished: 'contests.actions.continueSpectating',
  opensLater: 'contests.actions.opensAt',
  registrationClosed: 'contests.actions.registrationClosed',
  virtualDisallowed: 'contests.actions.virtualDisallowed',
  endedForStaff: 'contests.actions.endedForStaff',
};
/** A notice shown above the button: the time is over, and the button continues as a spectator. */
const NOTICE_KEYS: Partial<Record<ContestActionKind, string>> = {
  finished: 'contests.actions.finished',
};
/** Kinds whose button shows the opening time and cannot be pressed. */
const LOCKED_KINDS: readonly ContestActionKind[] = ['opensLater', 'registered'];

/** `current`: the viewer's running participation anywhere (`/contests/current`), read once by the page. */
const props = defineProps<{ contest: ContestDetail; current: CurrentParticipation | null }>();
const route = useRoute();
const session = useSessionStore();
const now = useNow();
const facts = computed(() => actionFactsOf(props.contest, session.user !== null, now.value));
const chosen = computed(() => contestAction(facts.value));
const isSwitchOpen = ref(false);
const isStartOpen = ref(false);
/** The request the viewer chose when the dialogs opened: a phase change while they ask must not swap it. */
const confirmedCommand = ref<ReturnType<typeof commandOf>>(null);
/** The viewer's running participation here, or null while `/contests/current` has not said so. */
const ownRun = computed(() =>
  props.current?.contest.key === props.contest.key ? props.current.participation : null,
);
/**
 * How the viewer takes part here. Until `/contests/current` answers, the phase decides: only a virtual run is
 * possible once the contest has ended, so the stronger "end the run" wording is never replaced by the live one.
 */
const ownKind = computed<ParticipationKind>(() => {
  if (ownRun.value) return participationKind(ownRun.value.virtual);
  return props.contest.phase === 'ended' ? 'virtual' : 'live';
});
/** A virtual run of another contest still going: joining here would end it, so the viewer is asked first. */
const replacedRun = computed(() => {
  const run = props.current;
  return run && run.contest.key !== props.contest.key && run.participation.virtual > 0 ? run : null;
});
/** The other run ended while the question was open: the question goes with it. */
watch(replacedRun, (run) => {
  if (!run) isSwitchOpen.value = false;
});
const { run, isPending, error, reset } = useParticipation(computed(() => props.contest.key));
const root = ref<HTMLElement | null>(null);
const isDialogOpen = ref(false);
const participationStatus = ref('');
const startClock = computed(() => formatClock(props.contest.startTime));
const virtualLength = computed(() =>
  spanMessage((Date.parse(props.contest.endTime) - Date.parse(props.contest.startTime)) / 1000),
);
/** The personal clock a start begins: a virtual run's length, or the windowed contest's time per participation. */
const startSpan = computed(() =>
  props.contest.timeLimit ? spanMessage(props.contest.timeLimit) : virtualLength.value,
);
const signInTarget = computed(() => ({
  path: '/login',
  query: { redirect: safeRedirect(route.fullPath) },
}));
const actionLabel = computed(() =>
  translate(TEXT_KEYS[chosen.value.kind], { time: startClock.value }),
);
const isLocked = computed(() => LOCKED_KINDS.includes(chosen.value.kind));
const hasButton = computed(() => isLocked.value || commandOf(chosen.value.kind) !== null);

const queryClient = useQueryClient();
const isRulesOpen = ref(false);
/** The detail is being read again after `rules_not_accepted` or `rules_changed`: its rules text may still be the old, empty one. */
const isRulesRefreshing = ref(false);
/** The rules revision the viewer ticked in this attempt; sent with the request and dropped when a new attempt starts. */
const acceptance = ref<RulesAcceptance | null>(null);
const needsRules = computed(
  () =>
    hasRules(props.contest.rules) &&
    needsRulesAcceptance(chosen.value.kind, props.contest.viewer.liveStatus),
);
/** Without a rules dialog to be deliberate in, a virtual run or a windowed first join asks before its clock starts. */
const needsStartConfirm = computed(
  () =>
    !needsRules.value &&
    (chosen.value.kind === 'virtual' ||
      (chosen.value.kind === 'join' && !!props.contest.timeLimit)),
);
/** Only the live participation carries the acceptance a virtual run is compared with; virtual runs never feed it. */
const previousAcceptance = computed(() => acceptanceOf(props.contest.viewer.liveParticipation));

const isRefusedWith = (failure: unknown, code: ParticipationRefusal) =>
  failure instanceof ApiError && failure.code === code;

/** A refusal one of the dialogs answers (the code, or the rules the page did not know about); anything else stays in the bar. */
function openDialogFor(failure: unknown): boolean {
  if (isRefusedWith(failure, ACCESS_CODE_REQUIRED)) {
    reset();
    isRulesOpen.value = false;
    isDialogOpen.value = true;
    return true;
  }
  if (!isRefusedWith(failure, RULES_NOT_ACCEPTED) && !isRefusedWith(failure, RULES_CHANGED))
    return false;
  acceptance.value = null;
  isDialogOpen.value = false;
  isRulesOpen.value = true;
  isRulesRefreshing.value = true;
  void queryClient
    .invalidateQueries({ queryKey: ['contests', 'detail'] })
    .finally(() => (isRulesRefreshing.value = false));
  return true;
}
function closeDialogs() {
  isDialogOpen.value = false;
  isRulesOpen.value = false;
  acceptance.value = null;
}
/** Runs the request behind the chosen action; the access code is passed through and never kept. */
async function perform(accessCode?: string) {
  const command = confirmedCommand.value;
  if (!command || isPending.value) return;
  try {
    await run(command, { accessCode, acceptance: acceptance.value ?? undefined });
  } catch (failure: unknown) {
    if (!openDialogFor(failure)) throw failure;
    return;
  }
  closeDialogs();
  participationStatus.value = translate(`contests.actions.done.${command}`);
  await nextTick();
  root.value?.focus();
}
function askCodeOrPerform() {
  if (chosen.value.needsAccessCode) isDialogOpen.value = true;
  else void perform().catch(() => undefined);
}
/** The leave button asks in its own dialog and confirms here, where the action shown is the one confirmed. */
function leave() {
  confirmedCommand.value = commandOf('leave');
  void perform().catch(() => undefined);
}
function start() {
  const command = commandOf(chosen.value.kind);
  if (isPending.value || command === null) return;
  confirmedCommand.value = command;
  if (command === 'join' && replacedRun.value) isSwitchOpen.value = true;
  else proceed();
}
/** After the switch question, if any: the rules, then the code, then the request. */
function proceed() {
  isSwitchOpen.value = false;
  reset();
  acceptance.value = null;
  if (needsRules.value) isRulesOpen.value = true;
  else if (needsStartConfirm.value) isStartOpen.value = true;
  else askCodeOrPerform();
}
/** The viewer is ready: the code dialog follows when the action needs a code, else the request goes now. */
function confirmStart() {
  isStartOpen.value = false;
  askCodeOrPerform();
}
/** Ticked and confirmed: the code dialog follows when the action needs a code, else the request goes now. */
function acceptRules() {
  acceptance.value = { revision: props.contest.rulesRevision };
  if (!chosen.value.needsAccessCode) {
    void perform().catch(() => undefined);
    return;
  }
  isRulesOpen.value = false;
  isDialogOpen.value = true;
}
/** Closing a dialog (Cancel, Escape, success) drops the last error, unless the other dialog takes over. */
watch(isDialogOpen, (isOpen) => {
  if (!isOpen && !isRulesOpen.value) reset();
});
watch(isRulesOpen, (isOpen) => {
  if (!isOpen && !isDialogOpen.value) reset();
});
</script>

<template>
  <div ref="root" data-testid="contest-actions" tabindex="-1" class="flex flex-col gap-2">
    <p data-testid="participation-status" role="status" aria-live="polite" class="sr-only">
      {{ participationStatus }}
    </p>
    <AppButton v-if="chosen.kind === 'signIn'" tone="primary" :to="signInTarget">
      {{ $t(signInLabelKey(facts)) }}
    </AppButton>
    <InContestStatus
      v-else-if="chosen.kind === 'leave'"
      :contest="contest"
      :kind="ownKind"
      :since="ownRun?.realStart ?? contest.viewer.liveParticipation?.realStart ?? null"
      :is-pending="isPending"
      :return-focus-to="() => root"
      @leave="leave"
    />
    <template v-else>
      <Chip v-if="chosen.kind === 'registered'" tone="accent" size="md" class="w-fit">
        {{ $t('contests.actions.registeredBadge') }}
      </Chip>
      <p v-if="NOTICE_KEYS[chosen.kind]" class="text-muted-foreground">
        {{ $t(NOTICE_KEYS[chosen.kind]!) }}
      </p>
      <AppButton
        v-if="hasButton"
        tone="primary"
        :disabled="isLocked"
        :loading="isPending"
        @click="start"
      >
        {{ actionLabel }}
      </AppButton>
      <p v-else class="text-muted-foreground">{{ actionLabel }}</p>
      <p v-if="chosen.kind === 'virtual'" class="text-sm text-muted-foreground">
        {{
          $t('contests.actions.virtualNote', {
            span: $t(virtualLength.key, virtualLength.params, virtualLength.count ?? 1),
          })
        }}
      </p>
      <p v-if="chosen.kind === 'spectate'" class="text-sm text-muted-foreground">
        {{ $t('contests.actions.spectateNote') }}
      </p>
    </template>
    <p
      v-if="error && !isDialogOpen && !isRulesOpen"
      role="alert"
      class="flex items-center gap-2.5 text-verdict-wa"
    >
      <InlineBit kind="sweat" />
      <span>{{ $t(errorMessageKey(error)) }}</span>
    </p>
    <ContestSwitchDialog
      v-if="replacedRun"
      v-model:visible="isSwitchOpen"
      :contest-name="contest.name"
      :replaced="replacedRun"
      :confirm-label="actionLabel"
      @confirm="proceed"
    />
    <ContestStartDialog
      v-model:visible="isStartOpen"
      :span="startSpan"
      :confirm-label="actionLabel"
      @confirm="confirmStart"
    />
    <AccessCodeDialog
      v-model:visible="isDialogOpen"
      :action-label="actionLabel"
      :contest-name="contest.name"
      :is-pending="isPending"
      :error="error"
      @submit="(code) => perform(code).catch(() => undefined)"
    />
    <ContestRulesDialog
      v-model:visible="isRulesOpen"
      :contest-name="contest.name"
      :revision="contest.rulesRevision"
      :rules-html="contest.rulesHtml"
      :is-refreshing="isRulesRefreshing"
      :action-label="actionLabel"
      :is-virtual="chosen.kind === 'virtual'"
      :is-pending="isPending"
      :error="error"
      :previous-acceptance="chosen.kind === 'virtual' ? previousAcceptance : null"
      @accept="acceptRules"
    />
  </div>
</template>
