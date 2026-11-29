<script setup lang="ts">
import '@fluentui/web-components/accordion-item.js'
import { ref } from 'vue'
import type { VfkAccordionItemProps } from './types'

withDefaults(defineProps<VfkAccordionItemProps>(), {
  heading: undefined,
  expanded: false,
  disabled: false,
  headingLevel: 2,
  size: undefined,
  markerPosition: undefined,
  block: false,
})

defineSlots<{
  /** 折叠面板内容 */
  default?: () => unknown
  /** 标题内容，优先于 heading */
  heading?: () => unknown
  /** 标题前的内容，如图标 */
  start?: () => unknown
  /** 自定义展开箭头 */
  'marker-expanded'?: () => unknown
  /** 自定义收起箭头 */
  'marker-collapsed'?: () => unknown
}>()

const el = ref<HTMLElement | null>(null)

defineExpose({ el })
</script>

<template>
  <fluent-accordion-item
    ref="el"
    :data-vfk-value="value"
    :expanded.attr="expanded ? '' : undefined"
    :disabled.attr="disabled ? '' : undefined"
    :heading-level.attr="headingLevel"
    :size.attr="size"
    :marker-position.attr="markerPosition"
    :block.attr="block ? '' : undefined"
  >
    <span v-if="$slots.start" slot="start" class="vfk-slot-inline">
      <slot name="start" />
    </span>
    <span slot="heading"><slot name="heading">{{ heading }}</slot></span>
    <span v-if="$slots['marker-expanded']" slot="marker-expanded" class="vfk-slot-inline">
      <slot name="marker-expanded" />
    </span>
    <span v-if="$slots['marker-collapsed']" slot="marker-collapsed" class="vfk-slot-inline">
      <slot name="marker-collapsed" />
    </span>
    <slot />
  </fluent-accordion-item>
</template>
