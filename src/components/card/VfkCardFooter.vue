<script setup lang="ts">
import { ref } from 'vue'

defineSlots<{
  /** 底部操作内容 */
  default?: () => unknown
}>()

const el = ref<HTMLDivElement | null>(null)

defineExpose({ el })
</script>

<template>
  <div ref="el" class="vfk-card-footer">
    <slot />
  </div>
</template>
