<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import type { ContestDetail } from '@/api/types/contests';
import Card from '@/components/ui/Card.vue';
import Disclosure from '@/components/ui/Disclosure.vue';
import { useLocaleStore } from '@/stores/locale.store';
import { contestRules } from './contest-rules';
import type { RuleRow } from './contest-rules';

const props = defineProps<{ contest: ContestDetail }>();
const { t } = useI18n();
const locale = useLocaleStore();
const rules = computed(() => contestRules(props.contest, locale.locale));
/** The rules are reference text: folded until the reader asks, so the rail stays short. */
const isOpen = ref(false);

/** Params that are message keys (the scoreboard visibility) are translated before they fill the sentence. */
function valueText(rule: RuleRow): string {
  const translatedParams = Object.fromEntries(
    Object.entries(rule.paramKeys ?? {}).map(([name, key]) => [name, t(key)]),
  );
  const count = typeof rule.params.count === 'number' ? rule.params.count : 1;
  const value = t(rule.valueKey, { ...rule.params, ...translatedParams }, count);
  return rule.suffixKey ? `${value} ${t(rule.suffixKey)}` : value;
}
</script>

<template>
  <Card padding="md" data-testid="contest-rules">
    <Disclosure v-model:open="isOpen" :label="$t('contests.rules.title')">
      <dl class="flex flex-col gap-2.5 text-sm">
        <div
          v-for="rule in rules"
          :key="rule.termKey"
          class="grid grid-cols-[8rem_minmax(0,1fr)] gap-3"
        >
          <dt class="text-muted-foreground">{{ $t(rule.termKey) }}</dt>
          <dd>
            {{ valueText(rule) }}
          </dd>
        </div>
      </dl>
    </Disclosure>
  </Card>
</template>
