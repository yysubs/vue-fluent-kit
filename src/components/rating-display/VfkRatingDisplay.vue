<script setup lang="ts">
import '@fluentui/web-components/rating-display.js'
import { ref } from 'vue'
import type { VfkRatingDisplayProps } from './types'

withDefaults(defineProps<VfkRatingDisplayProps>(), {
  value: undefined,
  max: 5,
  count: undefined,
  color: 'marigold',
  size: 'medium',
  compact: false,
})

defineSlots<{
  /** 自定义评分图标的 SVG 内容，按 viewBox="0 0 20 20" 绘制 */
  icon?: () => unknown
  /** 替换评分值文字 */
  value?: () => unknown
  /** 替换评价数量文字 */
  count?: () => unknown
}>()

const el = ref<HTMLElement | null>(null)

defineExpose({ el })
</script>

<template>
  <!-- 官方元素只读取直接放在 icon 插槽上的 svg，因此插槽内容由内置的 svg 包裹 -->
  <fluent-rating-display
    ref="el"
    :value.attr="value"
    :max.attr="max"
    :count.attr="count"
    :color.attr="color"
    :size.attr="size"
    :compact.attr="compact ? '' : undefined"
  >
    <svg v-if="$slots.icon" slot="icon" viewBox="0 0 20 20" aria-hidden="true">
      <slot name="icon" />
    </svg>
    <span v-if="$slots.value" slot="value" class="vfk-slot-inline">
      <slot name="value" />
    </span>
    <span v-if="$slots.count" slot="count" class="vfk-slot-inline">
      <slot name="count" />
    </span>
  </fluent-rating-display>
</template>
