<script setup lang="ts">
import { computed, ref } from 'vue'
import VfkTreeItem from '../tree/VfkTreeItem.vue'
import type { VfkNavItemProps } from './types'

interface VfkTreeItemExpose {
  el: HTMLElement | null
  focus: () => void
  blur: () => void
  toggleExpansion: () => void
}

const props = withDefaults(defineProps<VfkNavItemProps>(), {
  label: undefined,
  selectable: true,
  expanded: undefined,
})

const emit = defineEmits<{
  select: [selected: boolean, event: Event]
  'update:expanded': [expanded: boolean]
  toggle: [expanded: boolean, event: Event]
}>()

defineSlots<{
  /** 导航项内容，优先于 label 属性 */
  default?: () => unknown
  /** 文案前置内容（如图标） */
  start?: () => unknown
  /** 紧贴文案后的内容 */
  end?: () => unknown
  /** 行尾右对齐区域（如计数或操作按钮） */
  aside?: () => unknown
  /** 子级 VfkNavItem，用于可展开分组 */
  items?: () => unknown
  /** 自定义展开/收起箭头 */
  chevron?: () => unknown
}>()

const itemRef = ref<VfkTreeItemExpose | null>(null)

const el = computed(() => itemRef.value?.el ?? null)

function handleSelect(selected: boolean, event: Event) {
  emit('select', selected, event)
}

function handleUpdateExpanded(expanded: boolean) {
  emit('update:expanded', expanded)
}

function handleToggle(expanded: boolean, event: Event) {
  emit('toggle', expanded, event)
}

defineExpose({
  el,
  focus: () => itemRef.value?.focus(),
  blur: () => itemRef.value?.blur(),
  toggleExpansion: () => itemRef.value?.toggleExpansion(),
})
</script>

<template>
  <VfkTreeItem
    ref="itemRef"
    class="vfk-nav-item vfk-selection-indicator"
    :value="value"
    :selectable="selectable"
    :expanded="expanded"
    @select="handleSelect"
    @update:expanded="handleUpdateExpanded"
    @toggle="handleToggle"
  >
    <template v-if="$slots.start" #start>
      <slot name="start" />
    </template>
    <slot>{{ label }}</slot>
    <template v-if="$slots.end" #end>
      <slot name="end" />
    </template>
    <template v-if="$slots.aside" #aside>
      <slot name="aside" />
    </template>
    <template v-if="$slots.items" #items>
      <slot name="items" />
    </template>
    <template v-if="$slots.chevron" #chevron>
      <slot name="chevron" />
    </template>
  </VfkTreeItem>
</template>
