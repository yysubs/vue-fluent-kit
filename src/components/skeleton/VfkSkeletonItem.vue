<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { SKELETON_CONTEXT_KEY } from './context'
import type { VfkSkeletonItemProps } from './types'

const props = withDefaults(defineProps<VfkSkeletonItemProps>(), {
  shape: 'rectangle',
  size: 16,
  animation: undefined,
  appearance: undefined,
})

const context = inject(SKELETON_CONTEXT_KEY, null)

/** 单个占位块可覆盖父级骨架屏的动画与外观 */
const animation = computed(() => props.animation ?? context?.animation.value ?? 'wave')
const appearance = computed(() => props.appearance ?? context?.appearance.value ?? 'opaque')

/** rectangle 只固定高度并占满一行，circle 与 square 宽高相等 */
const itemStyle = computed(() => {
  const size = `${props.size}px`
  return props.shape === 'rectangle' ? { height: size } : { width: size, height: size }
})

const el = ref<HTMLDivElement | null>(null)

defineExpose({ el })
</script>

<template>
  <div
    ref="el"
    class="vfk-skeleton-item"
    :class="[
      `vfk-skeleton-item--${shape}`,
      `vfk-skeleton-item--${animation}`,
      `vfk-skeleton-item--${appearance}`,
    ]"
    :style="itemStyle"
    aria-hidden="true"
  />
</template>
