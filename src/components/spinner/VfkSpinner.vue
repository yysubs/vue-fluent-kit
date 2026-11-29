<script setup lang="ts">
import '@fluentui/web-components/spinner.js'
import { ref } from 'vue'
import type { VfkSpinnerProps } from './types'

withDefaults(defineProps<VfkSpinnerProps>(), {
  size: 'medium',
  appearance: 'primary',
})

defineSlots<{
  /** 替换默认的圆环指示器 */
  indicator?: () => unknown
}>()

const el = ref<HTMLElement | null>(null)

defineExpose({ el })
</script>

<template>
  <fluent-spinner ref="el" :size.attr="size" :appearance.attr="appearance">
    <span v-if="$slots.indicator" slot="indicator" class="vfk-slot-inline">
      <slot name="indicator" />
    </span>
  </fluent-spinner>
</template>
