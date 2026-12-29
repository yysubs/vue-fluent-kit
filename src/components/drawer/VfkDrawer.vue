<script setup lang="ts">
import '@fluentui/web-components/drawer.js'
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  watch,
  type StyleValue,
} from 'vue'
import {
  isComposingKeyEvent,
  isEscapeHandled,
  markEscapeHandled,
  registerEscapeLayer,
  type EscapeLayerHandle,
} from '../../utils/escape-stack'
import { DRAWER_CONTEXT_KEY } from './context'
import type { VfkDrawerProps } from './types'

interface FluentDrawerElement extends HTMLElement {
  show: () => void
  hide: () => void
}

const props = withDefaults(defineProps<VfkDrawerProps>(), {
  modelValue: false,
  type: 'modal',
  position: 'start',
  size: 'medium',
  width: undefined,
  height: undefined,
  maxHeight: undefined,
  topOffset: undefined,
  ariaLabelledby: undefined,
  ariaDescribedby: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [open: boolean]
  'open-change': [open: boolean, event: Event]
}>()

defineSlots<{
  /** 抽屉内容（放置 VfkDrawerBody） */
  default?: () => unknown
}>()

const el = ref<FluentDrawerElement | null>(null)
const titleId = ref<string | undefined>()
const isOpen = ref(false)
let showToken = 0
let suppressingToggle = false
let escapeHandle: EscapeLayerHandle | null = null

provide(DRAWER_CONTEXT_KEY, {
  setTitleId: (id) => {
    titleId.value = id
  },
})

const labelledBy = computed(() => props.ariaLabelledby ?? titleId.value)

const rootStyle = computed<StyleValue>(() => {
  const vars: Record<string, string> = {}
  if (props.width) vars['--drawer-width'] = props.width
  if (props.height) vars['--vfk-drawer-height'] = props.height
  if (props.maxHeight) vars['--vfk-drawer-max-height'] = props.maxHeight
  if (props.topOffset) vars['--vfk-drawer-top-offset'] = props.topOffset
  return Object.keys(vars).length > 0 ? vars : undefined
})

function unregisterEscapeLayer() {
  escapeHandle?.unregister()
  escapeHandle = null
}

function consumeEscape(): boolean {
  if (!isOpen.value || props.type !== 'modal') {
    return false
  }
  // 不调 preventDefault()，以保留原生 <dialog> 的 Escape -> cancel 关闭流程
  return true
}

function syncEscapeLayer() {
  if (!isOpen.value || props.type !== 'modal') {
    unregisterEscapeLayer()
    return
  }
  if (escapeHandle) return
  escapeHandle = registerEscapeLayer(consumeEscape)
}

function handleKeydown(event: KeyboardEvent) {
  if (
    !isOpen.value ||
    !escapeHandle?.isTop() ||
    event.key !== 'Escape' ||
    event.defaultPrevented ||
    isComposingKeyEvent(event) ||
    isEscapeHandled(event)
  ) {
    return
  }
  if (consumeEscape()) {
    event.stopPropagation()
    markEscapeHandled(event)
  }
}

/**
 * 非模态与内嵌抽屉调用官方 show() 时，浏览器会把焦点移到首个可聚焦子元素并滚动页面。
 * 内容没有显式 [autofocus] 时，恢复打开前的焦点与滚动位置，避免页面跳动。
 */
function showNonModal(node: FluentDrawerElement) {
  const token = ++showToken
  const active = document.activeElement as HTMLElement | null
  const scrollX = window.scrollX
  const scrollY = window.scrollY
  node.show()
  if (node.querySelector('[autofocus]')) return

  const restore = () => {
    if (token !== showToken || !node.isConnected) return
    const current = document.activeElement as HTMLElement | null
    // 只有焦点确实被 show() 移入抽屉时才恢复，避免覆盖用户在下一帧前的新焦点
    if (current !== node && (!current || !node.contains(current))) return
    if (active && active !== document.body && active.isConnected) {
      active.focus({ preventScroll: true })
    } else {
      current?.blur?.()
    }
    if (window.scrollX !== scrollX || window.scrollY !== scrollY) {
      window.scrollTo({ left: scrollX, top: scrollY, behavior: 'auto' })
    }
  }

  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(restore)
  } else {
    setTimeout(restore, 0)
  }
}

/** 将受控 modelValue 同步到底层 fluent-drawer 的打开状态 */
async function applyOpen(open: boolean) {
  const node = el.value
  if (!node || open === isOpen.value) return
  isOpen.value = open
  const token = ++showToken
  if (open) {
    // 页面首次渲染时自定义元素可能尚未升级，等定义完成后再调用官方方法
    if (typeof node.show !== 'function' && typeof customElements !== 'undefined') {
      await customElements.whenDefined('fluent-drawer')
      if (token !== showToken || !isOpen.value || !el.value) return
      customElements.upgrade(el.value)
    }
    const drawer = el.value
    if (!drawer || typeof drawer.show !== 'function') return
    if (props.type === 'modal') {
      drawer.show()
    } else {
      showNonModal(drawer)
    }
  } else if (typeof node.hide === 'function') {
    node.hide()
  }
}

function handleToggle(event: Event) {
  // 只认官方元素自身派发的 toggle，忽略内部嵌套组件冒泡与切换 type 时的内部重置事件
  if (suppressingToggle || event.target !== el.value) return
  const detail = (event as CustomEvent<{ newState?: string }>).detail
  const open = detail?.newState === 'open'
  if (open === isOpen.value) return
  if (!open) showToken += 1
  isOpen.value = open
  emit('update:modelValue', open)
  emit('open-change', open, event)
}

async function reopenForTypeChange() {
  const node = el.value
  if (!node || !isOpen.value) {
    return
  }
  const token = ++showToken
  if (typeof node.hide === 'function') {
    suppressingToggle = true
    try {
      node.hide()
    } finally {
      suppressingToggle = false
    }
  }
  await nextTick()
  if (token !== showToken || !isOpen.value || !el.value) {
    return
  }
  const drawer = el.value
  if (typeof drawer.show !== 'function') {
    return
  }
  if (props.type === 'modal') {
    drawer.show()
  } else {
    showNonModal(drawer)
  }
}

watch([isOpen, () => props.type], syncEscapeLayer, { immediate: true })
onMounted(() => applyOpen(Boolean(props.modelValue)))
// 合并监听以区分「本轮刚打开」与「展开中跨 modal 边界切态」，避免重复 showModal
watch(
  [() => Boolean(props.modelValue), () => props.type] as const,
  ([nextOpen, nextType], [prevOpen, prevType]) => {
    if (nextOpen !== prevOpen) {
      void applyOpen(nextOpen)
      return
    }
    if (isOpen.value && (nextType === 'modal') !== (prevType === 'modal')) {
      void reopenForTypeChange()
    }
  },
  { flush: 'post' },
)

onBeforeUnmount(() => {
  unregisterEscapeLayer()
  if (isOpen.value && typeof el.value?.hide === 'function') {
    el.value.hide()
  }
})

defineExpose({
  el,
  /** 命令式打开，由底层 toggle 事件回写 v-model */
  show: () => {
    const node = el.value
    if (isOpen.value || !node || typeof node.show !== 'function') return
    showToken += 1
    if (props.type === 'modal') {
      node.show()
    } else {
      showNonModal(node)
    }
  },
  /** 命令式关闭，由底层 toggle 事件回写 v-model */
  hide: () => {
    if (!isOpen.value) return
    showToken += 1
    if (typeof el.value?.hide === 'function') {
      el.value.hide()
    }
  },
})
</script>

<template>
  <fluent-drawer
    ref="el"
    :style="rootStyle"
    :type.attr="type"
    :position.attr="position"
    :size.attr="size"
    :data-vfk-open="isOpen ? '' : undefined"
    :aria-labelledby.attr="labelledBy"
    :aria-describedby.attr="ariaDescribedby"
    @keydown="handleKeydown"
    @toggle="handleToggle"
  >
    <slot />
  </fluent-drawer>
</template>
