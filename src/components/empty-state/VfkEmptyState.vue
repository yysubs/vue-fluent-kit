<script setup lang="ts">
import { ref } from 'vue'
import type { VfkEmptyStateProps } from './types'

withDefaults(defineProps<VfkEmptyStateProps>(), {
  title: undefined,
  description: undefined,
  appearance: 'dashed',
  size: 'medium',
  align: 'center',
})

defineSlots<{
  /** 装饰性图标或插画区域 */
  icon?: () => unknown
  /** 自定义标题内容，优先于 title 属性 */
  title?: () => unknown
  /** 自定义描述内容，优先于 description 属性 */
  default?: () => unknown
  /** 底部操作按钮区 */
  actions?: () => unknown
}>()

const el = ref<HTMLDivElement | null>(null)

defineExpose({ el })
</script>

<template>
  <div
    ref="el"
    class="vfk-empty-state"
    :class="[
      `vfk-empty-state--${appearance}`,
      `vfk-empty-state--${size}`,
      `vfk-empty-state--align-${align}`,
    ]"
  >
    <div v-if="$slots.icon" class="vfk-empty-state__icon" aria-hidden="true">
      <slot name="icon" />
    </div>
    <div v-if="$slots.title || title" class="vfk-empty-state__title">
      <slot name="title">{{ title }}</slot>
    </div>
    <div v-if="$slots.default || description" class="vfk-empty-state__description">
      <slot>{{ description }}</slot>
    </div>
    <div v-if="$slots.actions" class="vfk-empty-state__actions">
      <slot name="actions" />
    </div>
  </div>
</template>
