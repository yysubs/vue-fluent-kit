<script setup lang="ts">
import { ref } from 'vue'

defineSlots<{
  /** 预览内容（图片、视频或自定义媒体） */
  default?: () => unknown
}>()

const el = ref<HTMLDivElement | null>(null)

defineExpose({ el })
</script>

<template>
  <div ref="el" class="vfk-card-preview">
    <slot />
  </div>
</template>
