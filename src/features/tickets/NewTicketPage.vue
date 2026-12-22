<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue';
import { computed, ref } from 'vue';
import Card from '@/components/ui/Card.vue';
import Notice from '@/components/ui/Notice.vue';
import StateBit from '@/components/StateBit.vue';
import StatePanel from '@/components/StatePanel.vue';
import AppButton from '@/components/ui/AppButton.vue';
import FormField from '@/components/ui/FormField.vue';
import TextArea from '@/components/ui/TextArea.vue';
import TextInput from '@/components/ui/TextInput.vue';
import AdminLeaveGuard from '@/features/admin/ui/form/AdminLeaveGuard.vue';
import { translate } from '@/i18n';
import { useNewTicket } from './use-new-ticket';
import type { TicketDraft } from './ticket-draft';

const KIND_OPTIONS = [
  { value: 'problem', titleKey: 'tickets.new.problemKind', bodyKey: 'tickets.new.problemKindBody' },
  { value: 'general', titleKey: 'tickets.new.generalKind', bodyKey: 'tickets.new.generalKindBody' },
] as const;

const form = ref<HTMLFormElement | null>(null);
const {
  draft,
  dirtyCount,
  problemName,
  problemMissing,
  panelFailure,
  isPending,
  issueKeyOf,
  submit,
} = useNewTicket(form);

const errorText = (field: keyof TicketDraft) => {
  const key = issueKeyOf(field);
  return key ? translate(key, { code: draft.problemCode.trim() }) : undefined;
};
const trimmedCode = computed(() => draft.problemCode.trim());
</script>

<template>
  <div class="page-column [--page-width:var(--qh-page-form)]">
    <PageHeader
      :title="$t('tickets.newTicket')"
      :crumbs="[
        { label: $t('tickets.title'), to: { name: 'tickets' } },
        { label: $t('tickets.new.breadcrumb') },
      ]"
      :back="{ to: { name: 'tickets' }, label: $t('tickets.title') }"
    >
      <template #start><StateBit variant="writing" size="inline" /></template>
    </PageHeader>
    <Notice tone="info" :title="$t('tickets.new.before')">
      <ul class="list-disc space-y-1 pl-5">
        <li>
          <RouterLink
            :to="{ name: 'tickets', query: { scope: 'all', open: '1' } }"
            class="text-foreground underline"
          >
            {{ $t('tickets.new.checkOpen') }}
          </RouterLink>
        </li>
        <li>{{ $t('tickets.new.describe') }}</li>
      </ul>
    </Notice>
    <Card as="section" padding="md">
      <form ref="form" novalidate class="flex flex-col gap-5" @submit.prevent="submit">
        <fieldset class="flex flex-col gap-3">
          <legend class="mb-2 text-sm font-semibold">{{ $t('tickets.new.about') }}</legend>
          <div class="grid gap-3 sm:grid-cols-2">
            <label
              v-for="option in KIND_OPTIONS"
              :key="option.value"
              class="flex cursor-pointer flex-col gap-1 rounded-row border p-4"
              :class="
                draft.kind === option.value ? 'border-primary bg-primary-soft' : 'border-input'
              "
            >
              <span class="flex items-center gap-2 font-semibold">
                <input v-model="draft.kind" type="radio" name="kind" :value="option.value" />
                {{ $t(option.titleKey) }}
              </span>
              <span class="text-meta text-muted-foreground">{{ $t(option.bodyKey) }}</span>
            </label>
          </div>
        </fieldset>

        <template v-if="draft.kind === 'problem'">
          <!-- The lookup line also describes the code field. -->
          <FormField
            input-id="problemCode"
            :label="$t('tickets.new.problemCode')"
            :error="errorText('problemCode')"
            described-by="problem-lookup"
          >
            <TextInput
              v-model="draft.problemCode"
              name="problemCode"
              :readonly="isPending"
              autocomplete="off"
            />
          </FormField>
          <p id="problem-lookup" aria-live="polite" class="min-h-6 text-meta text-muted-foreground">
            <template v-if="problemName">{{
              $t('tickets.new.problemName', { name: problemName })
            }}</template>
            <template v-else-if="problemMissing">{{
              $t('tickets.new.problemMissing', { code: trimmedCode })
            }}</template>
          </p>
        </template>
        <FormField
          v-else
          input-id="issueUrl"
          :label="$t('tickets.new.url')"
          :hint="$t('tickets.new.urlHint')"
          :error="errorText('issueUrl')"
        >
          <TextInput
            v-model="draft.issueUrl"
            name="issueUrl"
            :readonly="isPending"
            type="url"
            autocomplete="off"
          />
        </FormField>

        <FormField input-id="title" :label="$t('tickets.new.title')" :error="errorText('title')">
          <TextInput v-model="draft.title" name="title" :readonly="isPending" />
        </FormField>

        <FormField input-id="body" :label="$t('tickets.new.body')" :error="errorText('body')">
          <TextArea
            v-model="draft.body"
            name="body"
            :readonly="isPending"
            rows="8"
            class="min-h-40"
          />
        </FormField>

        <StatePanel
          v-if="panelFailure"
          kind="error"
          :title="$t(panelFailure.titleKey)"
          :body="$t(panelFailure.bodyKey, panelFailure.bodyParams ?? {})"
        />
        <div class="flex flex-wrap items-center justify-end gap-3">
          <AppButton :to="{ name: 'tickets' }">{{ $t('common.cancel') }}</AppButton>
          <AppButton type="submit" tone="primary" :loading="isPending">
            {{ $t('tickets.new.submit') }}
          </AppButton>
        </div>
      </form>
    </Card>
    <AdminLeaveGuard :dirty-count="dirtyCount" />
  </div>
</template>
