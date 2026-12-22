import { computed, reactive, ref, watch } from 'vue';
import type { OrganizationDetail } from '@/api/types/organizations';
import { changedSince, cloneValue } from '../ui/form/dirty-form';
import {
  changedOrganizationFields,
  emptyOrganizationForm,
  toOrganizationForm,
} from './organization-form';
import type { OrganizationForm } from './organization-form';

/**
 * The form and the last saved state it is compared with. A loaded organization seeds both; a
 * refetch seeds them again only while nothing is typed, so unsaved input is never overwritten.
 */
export function useOrganizationFormState(loaded: () => OrganizationDetail | undefined) {
  const baseline = ref<OrganizationForm>(emptyOrganizationForm());
  const form = reactive<OrganizationForm>(emptyOrganizationForm());
  const isDirty = computed(
    () => Object.keys(changedOrganizationFields(baseline.value, form, true)).length > 0,
  );

  function seed(next: OrganizationForm) {
    baseline.value = cloneValue(next);
    Object.assign(form, cloneValue(next));
  }

  /** The answer to a save that sent `sent`: the new baseline; what was typed meanwhile stays in the form. */
  function adoptSaved(saved: OrganizationForm, sent: OrganizationForm) {
    const typedSince = changedSince<OrganizationForm>(form, sent);
    seed(saved);
    Object.assign(form, typedSince);
  }

  watch(
    loaded,
    (detail) => {
      if (detail && !isDirty.value) seed(toOrganizationForm(detail));
    },
    { immediate: true },
  );

  return { baseline, form, seed, adoptSaved };
}

export type OrganizationFormState = ReturnType<typeof useOrganizationFormState>;
