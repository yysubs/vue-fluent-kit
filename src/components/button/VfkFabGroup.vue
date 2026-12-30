<script setup lang="ts">
import { computed, ref, type StyleValue } from 'vue'
import type { VfkFabGroupProps } from './types'

const props = withDefaults(defineProps<VfkFabGroupProps>(), {
  position: 'bottom-end',
  direction: 'column',
  offset: undefined,
  offsetX: undefined,
  offsetY: undefined,
  fixed: true,
  ariaLabel: '快捷操作',
})

defineSlots<{
  /** 悬浮按钮列表（放置 VfkButton） */
  default?: () => unknown
}>()

const el = ref<HTMLDivElement | null>(null)

const groupStyle = computed<StyleValue>(() => {
  const vars: Record<string, string> = {}
  const x = props.offsetX ?? props.offset
  const y = props.offsetY ?? props.offset
  if (x) {
    vars['--vfk-fab-offset-x'] = x
  }
  if (y) {
    vars['--vfk-fab-offset-y'] = y
  }
  return Object.keys(vars).length > 0 ? vars : undefined
})

defineExpose({ el })
</script>

<template>
  <div
    ref="el"
    role="group"
    class="vfk-fab-group"
    :class="[
      `vfk-fab-group--${position}`,
      `vfk-fab-group--${direction}`,
      { 'vfk-fab-group--fixed': fixed },
    ]"
    :style="groupStyle"
    :aria-label="ariaLabel"
  >
    <slot />
  </div>
</template>
