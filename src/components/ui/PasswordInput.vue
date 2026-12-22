<script setup lang="ts">
import { Eye, EyeOff } from '@lucide/vue';
import { ref } from 'vue';
import { InputGroupButton } from '@/components/shadcn/input-group';
import TextInput from './TextInput.vue';

/** A `TextInput` for a password with a show button. Extra attributes go to the input. */
defineOptions({ inheritAttrs: false });
const model = defineModel<string>({ required: true });
const isShown = ref(false);
</script>

<template>
  <TextInput v-bind="$attrs" v-model="model" :type="isShown ? 'text' : 'password'">
    <template #suffix>
      <InputGroupButton
        size="icon-sm"
        class="touch:size-11"
        :aria-pressed="isShown ? 'true' : 'false'"
        :aria-label="$t('auth.showPassword')"
        @click="isShown = !isShown"
      >
        <EyeOff v-if="isShown" aria-hidden="true" />
        <Eye v-else aria-hidden="true" />
      </InputGroupButton>
    </template>
  </TextInput>
</template>
