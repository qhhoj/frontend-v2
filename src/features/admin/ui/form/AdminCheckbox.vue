<script setup lang="ts">
import { computed, useId } from 'vue';
import Checkbox from '@/components/ui/Checkbox.vue';
import { usePermissions } from '@/stores/use-permissions';
import { needsPermissionText } from '../permission-text';

/** A `Checkbox` that a missing permission can lock. */
const model = defineModel<boolean>({ required: true });
const props = defineProps<{
  label: string;
  description?: string;
  /** A permission codename. It disables the box and names the permission. */
  lockedBy?: string;
  inputId?: string;
}>();
const { isSuperuser } = usePermissions();
const lockedId = useId();
const lockedText = computed(() => (props.lockedBy ? needsPermissionText(props.lockedBy) : ''));
</script>

<template>
  <div class="flex flex-col">
    <Checkbox
      v-model="model"
      :label="label"
      :description="description"
      :disabled="!!lockedBy"
      :input-id="inputId"
      :aria-describedby="lockedBy ? lockedId : undefined"
    />
    <span
      v-if="lockedBy"
      :id="lockedId"
      class="pl-8 text-caption leading-4 text-muted-foreground"
      :title="isSuperuser ? lockedBy : undefined"
    >
      {{ lockedText }}
    </span>
  </div>
</template>
