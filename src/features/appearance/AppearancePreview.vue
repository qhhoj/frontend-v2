<script setup lang="ts">
import Card from '@/components/ui/Card.vue';
</script>

<template>
  <!-- Decorative: it shows the page's own tokens at work, so assistive technology skips it. Nothing
       in here is focusable. -->
  <div aria-hidden="true" class="flex flex-col gap-3.5">
    <Card class="flex flex-col gap-3.5 p-5">
      <div class="flex items-center justify-between gap-3">
        <h3 class="text-title font-semibold tracking-tight">{{ $t('appearance.previewTitle') }}</h3>
        <span
          class="rounded-pill bg-verdict-ac-bg px-3 py-1 text-caption leading-4 font-semibold text-verdict-ac"
        >
          AC
        </span>
      </div>
      <p class="leading-relaxed">
        {{ $t('appearance.previewBody') }}
        <span class="text-primary-text underline">{{ $t('appearance.previewLink') }}</span>
      </p>
      <span
        class="bg-primary flex min-h-(--qh-control) items-center justify-center rounded-control text-sm font-semibold text-primary-foreground"
      >
        {{ $t('appearance.previewSubmit') }}
      </span>
    </Card>
    <span
      class="inline-flex h-10 w-fit items-center gap-2 rounded-control border border-primary bg-primary-soft px-3.5 text-sm text-primary-soft-foreground"
    >
      <span class="bg-primary size-6 rounded-full" />
      {{ $t('appearance.previewTag') }}
    </span>
  </div>
</template>
