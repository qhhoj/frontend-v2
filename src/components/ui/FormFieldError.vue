<script setup lang="ts">
import { CircleAlert } from 'lucide-vue-next';
import { FieldError } from '@/components/shadcn/field';

/**
 * A field's error line (shadcn `FieldError`): icon and text, `id` named by the control's `aria-describedby`. `scale="admin"` is
 * the admin forms' variant, kept until the admin area moves to one line.
 */
withDefaults(defineProps<{ id: string; message: string; scale?: 'meta' | 'admin' }>(), {
  scale: 'meta',
});
</script>

<template>
  <FieldError
    :id="id"
    class="flex gap-1.5"
    :class="scale === 'admin' ? 'items-start' : 'items-center'"
  >
    <CircleAlert
      aria-hidden="true"
      class="size-3.5 shrink-0"
      :class="scale === 'admin' && 'mt-0.5'"
    />
    <span>{{ message }}</span>
  </FieldError>
</template>
