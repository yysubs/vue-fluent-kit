<script setup lang="ts">
import { computed, ref, useSlots } from 'vue'
import VfkDrawer from '../drawer/VfkDrawer.vue'
import VfkTree from '../tree/VfkTree.vue'
import type { VfkNavDrawerProps } from './types'

interface VfkDrawerExpose {
  el: HTMLElement | null
}

interface VfkTreeExpose {
  focus: () => void
  blur: () => void
}

const props = withDefaults(defineProps<VfkNavDrawerProps>(), {
  modelValue: undefined,
  title: undefined,
  width: '260px',
  ariaLabel: '主导航',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string, event: Event]
}>()

defineSlots<{
  /** 头部内容，优先于 title 属性 */
  header?: () => unknown
  /** 头部右侧操作区 */
  'header-actions'?: () => unknown
  /** 导航项列表（放置 VfkNavItem） */
  default?: () => unknown
  /** 底部区域 */
  footer?: () => unknown
}>()

const slots = useSlots()
const drawerRef = ref<VfkDrawerExpose | null>(null)
const treeRef = ref<VfkTreeExpose | null>(null)

const hasHeader = computed(
  () => Boolean(props.title || slots.header || slots['header-actions']),
)
const el = computed(() => drawerRef.value?.el ?? null)

function handleChange(value: string, event: Event) {
  emit('update:modelValue', value)
  emit('change', value, event)
}

defineExpose({
  el,
  focus: () => treeRef.value?.focus(),
  blur: () => treeRef.value?.blur(),
})
</script>

<template>
  <VfkDrawer
    ref="drawerRef"
    class="vfk-nav-drawer"
    type="inline"
    :role.attr="'navigation'"
    :aria-label="ariaLabel"
    :model-value="true"
    :width="width"
  >
    <div v-if="hasHeader" class="vfk-nav-drawer__header">
      <div class="vfk-nav-drawer__title">
        <slot name="header">{{ title }}</slot>
      </div>
      <div v-if="$slots['header-actions']" class="vfk-nav-drawer__header-actions">
        <slot name="header-actions" />
      </div>
    </div>

    <div class="vfk-nav-drawer__body">
      <VfkTree
        ref="treeRef"
        :model-value="modelValue"
        appearance="transparent"
        @change="handleChange"
      >
        <slot />
      </VfkTree>
    </div>

    <div v-if="$slots.footer" class="vfk-nav-drawer__footer">
      <slot name="footer" />
    </div>
  </VfkDrawer>
</template>
