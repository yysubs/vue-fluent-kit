<script setup lang="ts">
import { computed, ref, useSlots, watch } from 'vue'
import VfkDrawer from '../drawer/VfkDrawer.vue'
import VfkTree from '../tree/VfkTree.vue'
import type { VfkNavDrawerProps } from './types'

interface VfkDrawerExpose {
  el: HTMLElement | null
  show: () => void
  hide: () => void
}

interface VfkTreeExpose {
  focus: () => void
  blur: () => void
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const props = withDefaults(defineProps<VfkNavDrawerProps>(), {
  modelValue: undefined,
  title: undefined,
  type: 'inline',
  open: undefined,
  position: 'start',
  size: undefined,
  width: undefined,
  height: undefined,
  maxHeight: undefined,
  topOffset: undefined,
  ariaLabel: '主导航',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string, event: Event]
  'update:open': [open: boolean]
  'open-change': [open: boolean, event: Event]
}>()

defineSlots<{
  /** 头部内容，优先于 title 属性 */
  header?: () => unknown
  /** 头部右侧操作区 */
  'header-actions'?: () => unknown
  /** 自定义非树形内容（如卡片列表），传入后跳过内部 VfkTree */
  content?: () => unknown
  /** 导航项列表（放置 VfkNavItem） */
  default?: () => unknown
  /** 底部区域 */
  footer?: () => unknown
}>()

const slots = useSlots()
const drawerRef = ref<VfkDrawerExpose | null>(null)
const treeRef = ref<VfkTreeExpose | null>(null)
const bodyRef = ref<HTMLElement | null>(null)
const internalOpen = ref(props.type === 'inline')

const hasHeader = computed(
  () => Boolean(props.title || slots.header || slots['header-actions']),
)
const el = computed(() => drawerRef.value?.el ?? null)
const effectiveOpen = computed(() => (props.open !== undefined ? props.open : internalOpen.value))
const effectiveWidth = computed(() => props.width ?? (props.position === 'top' ? undefined : '260px'))
const drawerRole = computed(() => (props.type === 'modal' ? undefined : 'navigation'))

watch(
  () => props.type,
  (next) => {
    if (props.open === undefined) {
      internalOpen.value = next === 'inline'
    }
  },
)

function handleChange(value: string, event: Event) {
  emit('update:modelValue', value)
  emit('change', value, event)
}

function handleOpenUpdate(next: boolean) {
  if (props.open === undefined) {
    internalOpen.value = next
  }
  emit('update:open', next)
}

function handleOpenChange(next: boolean, event: Event) {
  emit('open-change', next, event)
}

function focusContent() {
  if (treeRef.value) {
    treeRef.value.focus()
    return
  }
  const firstFocusable = bodyRef.value?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
  firstFocusable?.focus()
}

function blurContent() {
  if (treeRef.value) {
    treeRef.value.blur()
    return
  }
  const active = document.activeElement
  if (active instanceof HTMLElement && el.value?.contains(active)) {
    active.blur()
  }
}

defineExpose({
  el,
  focus: focusContent,
  blur: blurContent,
  show: () => drawerRef.value?.show(),
  hide: () => drawerRef.value?.hide(),
})
</script>

<template>
  <VfkDrawer
    ref="drawerRef"
    class="vfk-nav-drawer"
    :type="type"
    :position="position"
    :size="size"
    :role.attr="drawerRole"
    :aria-label="ariaLabel"
    :model-value="effectiveOpen"
    :width="effectiveWidth"
    :height="height"
    :max-height="maxHeight"
    :top-offset="topOffset"
    @update:model-value="handleOpenUpdate"
    @open-change="handleOpenChange"
  >
    <div v-if="hasHeader" class="vfk-nav-drawer__header">
      <div class="vfk-nav-drawer__title">
        <slot name="header">{{ title }}</slot>
      </div>
      <div v-if="$slots['header-actions']" class="vfk-nav-drawer__header-actions">
        <slot name="header-actions" />
      </div>
    </div>

    <div ref="bodyRef" class="vfk-nav-drawer__body">
      <slot v-if="$slots.content" name="content" />
      <VfkTree
        v-else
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
