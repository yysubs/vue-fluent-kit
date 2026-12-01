<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { SKELETON_CONTEXT_KEY } from './context'
import type { VfkSkeletonProps } from './types'

const props = withDefaults(defineProps<VfkSkeletonProps>(), {
  animation: 'wave',
  appearance: 'opaque',
  label: '正在加载',
})

defineSlots<{
  /** 占位块列表（放置 VfkSkeletonItem）或自定义布局容器 */
  default?: () => unknown
}>()

provide(SKELETON_CONTEXT_KEY, {
  animation: computed(() => props.animation),
  appearance: computed(() => props.appearance),
})

const el = ref<HTMLDivElement | null>(null)

defineExpose({ el })
</script>

<template>
  <div ref="el" class="vfk-skeleton" role="status" aria-busy="true">
    <span v-if="label" class="vfk-skeleton__label">{{ label }}</span>
    <slot />
  </div>
</template>
