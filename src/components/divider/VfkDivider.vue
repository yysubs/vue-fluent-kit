<script setup lang="ts">
import '@fluentui/web-components/divider.js'
import { ref } from 'vue'
import type { VfkDividerProps } from './types'

withDefaults(defineProps<VfkDividerProps>(), {
  orientation: 'horizontal',
  alignContent: 'center',
  appearance: undefined,
  inset: false,
  role: 'separator',
})

defineSlots<{
  /** 分隔线中间的文字 */
  default?: () => unknown
}>()

const el = ref<HTMLElement | null>(null)

defineExpose({ el })
</script>

<template>
  <!-- 官方只给元素子节点应用文字样式，插槽内容外包一层 span -->
  <fluent-divider
    ref="el"
    :role.attr="role"
    :orientation.attr="orientation"
    :align-content.attr="alignContent"
    :appearance.attr="appearance"
    :inset.attr="inset ? '' : undefined"
  >
    <span v-if="$slots.default"><slot /></span>
  </fluent-divider>
</template>
