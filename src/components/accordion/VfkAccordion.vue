<script setup lang="ts">
import '@fluentui/web-components/accordion.js'
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { AccordionModelValue, VfkAccordionProps } from './types'

interface FluentAccordionItemElement extends HTMLElement {
  expanded: boolean
}

const props = withDefaults(defineProps<VfkAccordionProps>(), {
  modelValue: undefined,
  expandMode: 'multi',
})

const emit = defineEmits<{
  'update:modelValue': [value: AccordionModelValue]
  change: [value: AccordionModelValue, event: Event]
}>()

defineSlots<{
  /** 手风琴项列表（放置 VfkAccordionItem） */
  default?: () => unknown
}>()

const el = ref<HTMLElement | null>(null)

/** 只取直接子级，放在折叠内容里的嵌套手风琴不计入 */
function getItems(): FluentAccordionItemElement[] {
  if (!el.value) return []
  return Array.from(el.value.children).filter(
    (child): child is FluentAccordionItemElement =>
      child.tagName === 'FLUENT-ACCORDION-ITEM',
  )
}

/** 从子项当前展开状态得出 v-model 值 */
function readModelValue(): AccordionModelValue {
  const expanded = getItems()
    .filter((item) => item.expanded)
    .map((item) => item.dataset.vfkValue ?? '')
  return props.expandMode === 'single' ? (expanded[0] ?? '') : expanded
}

/** 将受控 modelValue 同步到子项的 expanded */
function syncExpanded() {
  if (props.modelValue === undefined) return
  const values = Array.isArray(props.modelValue)
    ? props.modelValue
    : [props.modelValue as string]
  const target = props.expandMode === 'single' ? values.slice(0, 1) : values
  for (const item of getItems()) {
    const next = target.includes(item.dataset.vfkValue ?? '')
    if (item.expanded !== next) {
      item.expanded = next
    }
  }
}

function isEqual(a: AccordionModelValue, b: AccordionModelValue): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((value, index) => value === b[index])
  }
  return a === b
}

function handleChange(event: Event) {
  // 嵌套在折叠内容里的手风琴的 change 会冒泡上来，这里只处理自己的
  if (event.target !== el.value) return
  const next = readModelValue()
  if (props.modelValue !== undefined && isEqual(props.modelValue, next)) return
  emit('update:modelValue', next)
  emit('change', next, event)
  void nextTick(syncExpanded)
}

let observer: MutationObserver | undefined

onMounted(() => {
  syncExpanded()
  void nextTick(syncExpanded)
  if (typeof MutationObserver !== 'undefined' && el.value) {
    // 受控模式下后续新增或移除子项时重新同步展开状态
    observer = new MutationObserver(syncExpanded)
    observer.observe(el.value, { childList: true })
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
})

// deep: 兼容业务方在 multi 模式下直接 push / splice 修改数组
watch(() => [props.modelValue, props.expandMode], syncExpanded, { flush: 'post', deep: true })

defineExpose({ el })
</script>

<template>
  <fluent-accordion ref="el" :expand-mode.attr="expandMode" @change="handleChange">
    <slot />
  </fluent-accordion>
</template>
