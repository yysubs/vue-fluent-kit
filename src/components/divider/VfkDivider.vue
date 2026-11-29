<script setup lang="ts">
import '@fluentui/web-components/divider.js'
import { Comment, Fragment, ref, Text, useSlots, type VNode } from 'vue'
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

const slots = useSlots()
const el = ref<HTMLElement | null>(null)

/** 调用方写了插槽但内容被 v-if 关掉时只会得到注释节点，这里判断插槽里是否有真实内容 */
function hasContent(): boolean {
  const hasRealNode = (nodes: unknown[]): boolean =>
    nodes.some((node) => {
      if (typeof node !== 'object' || node === null) return false
      const vnode = node as VNode
      if (vnode.type === Comment) return false
      if (vnode.type === Fragment) return hasRealNode(vnode.children as unknown[])
      if (vnode.type === Text) return typeof vnode.children === 'string' && vnode.children.trim() !== ''
      return true
    })
  return hasRealNode(slots.default?.() ?? [])
}

defineExpose({ el })
</script>

<template>
  <!-- 官方只给元素子节点应用文字样式，有文字时外包一层 span -->
  <fluent-divider
    ref="el"
    :role.attr="role"
    :orientation.attr="orientation"
    :align-content.attr="alignContent"
    :appearance.attr="appearance"
    :inset.attr="inset ? '' : undefined"
  >
    <span v-if="hasContent()"><slot /></span>
  </fluent-divider>
</template>
