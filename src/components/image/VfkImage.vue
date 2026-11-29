<script setup lang="ts">
import '@fluentui/web-components/image.js'
import { ref } from 'vue'
import type { VfkImageProps } from './types'

withDefaults(defineProps<VfkImageProps>(), {
  fit: undefined,
  shape: undefined,
  block: false,
  bordered: false,
  shadow: false,
})

defineSlots<{
  /** img / picture / video / canvas 等媒体元素，只有 img 会应用填充与形状样式 */
  default?: () => unknown
}>()

const el = ref<HTMLElement | null>(null)

defineExpose({ el })
</script>

<template>
  <fluent-image
    ref="el"
    class="vfk-image"
    :class="{ 'vfk-image--block': block }"
    :fit.attr="fit"
    :shape.attr="shape"
    :block.attr="block ? '' : undefined"
    :bordered.attr="bordered ? '' : undefined"
    :shadow.attr="shadow ? '' : undefined"
  >
    <slot />
  </fluent-image>
</template>
