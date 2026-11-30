<script setup lang="ts">
import { useSlots } from 'vue'
import type { VfkToastProps } from './types'

withDefaults(defineProps<VfkToastProps>(), {
  title: undefined,
  body: undefined,
  intent: 'info',
  appearance: 'bar',
  closable: true,
  closeLabel: '关闭',
  leaving: false,
})

const emit = defineEmits<{
  dismiss: []
}>()

const slots = useSlots()
</script>

<template>
  <div
    class="vfk-toast"
    :class="[`vfk-toast--${intent}`, `vfk-toast--${appearance}`, { 'vfk-toast--leaving': leaving }]"
    :role="intent === 'error' ? 'alert' : 'status'"
    aria-atomic="true"
  >
    <span class="vfk-toast__icon" aria-hidden="true">
      <!-- info -->
      <svg v-if="intent === 'info'" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="10" r="7.25" stroke="currentColor" stroke-width="1.5" />
        <path d="M10 9.25v4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        <circle cx="10" cy="6.5" r="1" fill="currentColor" />
      </svg>
      <!-- success -->
      <svg v-else-if="intent === 'success'" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="10" r="7.25" stroke="currentColor" stroke-width="1.5" />
        <path d="m6.75 10.25 2.25 2.25 4.25-4.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <!-- warning -->
      <svg v-else-if="intent === 'warning'" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="10" r="7.25" stroke="currentColor" stroke-width="1.5" />
        <path d="M10 5.75v5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        <circle cx="10" cy="13.5" r="1" fill="currentColor" />
      </svg>
      <!-- error -->
      <svg v-else width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="10" r="7.25" stroke="currentColor" stroke-width="1.5" />
        <path d="m7.25 7.25 5.5 5.5M12.75 7.25l-5.5 5.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
      </svg>
    </span>

    <div class="vfk-toast__content">
      <div v-if="title || slots.title" class="vfk-toast__title">
        <slot name="title">{{ title }}</slot>
      </div>
      <div v-if="body || slots.default" class="vfk-toast__body">
        <slot>{{ body }}</slot>
      </div>
      <div v-if="slots.actions" class="vfk-toast__actions">
        <slot name="actions" />
      </div>
    </div>

    <button
      v-if="closable"
      type="button"
      class="vfk-toast__close"
      :aria-label="closeLabel"
      @click="emit('dismiss')"
    >
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="m5.25 5.25 9.5 9.5M14.75 5.25l-9.5 9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
      </svg>
    </button>
  </div>
</template>
