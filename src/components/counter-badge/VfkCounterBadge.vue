<script setup lang="ts">
import '@fluentui/web-components/counter-badge.js'
import { ref } from 'vue'
import type { VfkCounterBadgeProps } from './types'

withDefaults(defineProps<VfkCounterBadgeProps>(), {
  count: 0,
  overflowCount: 99,
  showZero: false,
  dot: false,
  appearance: 'filled',
  color: 'brand',
  size: 'medium',
  shape: 'circular',
})

defineSlots<{
  /** 前置图标 */
  start?: () => unknown
  /** 后置内容 */
  end?: () => unknown
}>()

const el = ref<HTMLElement | null>(null)

defineExpose({ el })
</script>

<template>
  <fluent-counter-badge
    ref="el"
    :count.attr="count"
    :overflow-count.attr="overflowCount"
    :show-zero.attr="showZero ? '' : undefined"
    :dot.attr="dot ? '' : undefined"
    :appearance.attr="appearance"
    :color.attr="color"
    :size.attr="size"
    :shape.attr="shape"
  >
    <span v-if="$slots.start" slot="start" class="vfk-slot-inline"><slot name="start" /></span>
    <span v-if="$slots.end" slot="end" class="vfk-slot-inline"><slot name="end" /></span>
  </fluent-counter-badge>
</template>
