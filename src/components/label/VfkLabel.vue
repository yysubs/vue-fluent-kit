<script setup lang="ts">
import '@fluentui/web-components/label.js'
import { ref } from 'vue'
import type { VfkLabelProps } from './types'

withDefaults(defineProps<VfkLabelProps>(), {
  size: 'medium',
  weight: 'regular',
  required: false,
  disabled: false,
})

defineSlots<{
  /** 标签文字 */
  default?: () => unknown
}>()

const el = ref<HTMLElement | null>(null)

defineExpose({ el })
</script>

<template>
  <fluent-label
    ref="el"
    :size.attr="size"
    :weight.attr="weight"
    :required.attr="required ? '' : undefined"
    :disabled.attr="disabled ? '' : undefined"
  >
    <slot />
  </fluent-label>
</template>
