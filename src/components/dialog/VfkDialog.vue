<script setup lang="ts">
import '@fluentui/web-components/dialog.js'
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, watch, type StyleValue } from 'vue'
import {
  isComposingKeyEvent,
  isEscapeHandled,
  markEscapeHandled,
  registerEscapeLayer,
  type EscapeLayerHandle,
} from '../../utils/escape-stack'
import { DIALOG_CONTEXT_KEY } from './context'
import type { VfkDialogProps } from './types'

interface FluentDialogElement extends HTMLElement {
  show: () => void
  hide: () => void
}

const FOCUSABLE_SELECTOR = [
  'button',
  '[href]',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'fluent-button',
  'fluent-anchor-button',
  'fluent-text-input',
  'fluent-textarea',
  'fluent-checkbox',
  'fluent-switch',
  'fluent-radio',
  'fluent-dropdown',
  '[tabindex]:not([tabindex="-1"])',
]
  .map((selector) => `${selector}:not([disabled]):not([aria-disabled="true"])`)
  .join(', ')

const props = withDefaults(defineProps<VfkDialogProps>(), {
  modelValue: false,
  type: 'modal',
  tone: 'neutral',
  closeOnBackdrop: undefined,
  closeOnEscape: undefined,
  focusKey: undefined,
  ariaLabel: undefined,
  ariaLabelledby: undefined,
  ariaDescribedby: undefined,
  maxWidth: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [open: boolean]
  'open-change': [open: boolean, event: Event]
}>()

defineSlots<{
  /** 对话框内容（放置 VfkDialogBody） */
  default?: () => unknown
}>()

const el = ref<FluentDialogElement | null>(null)
const titleId = ref<string | undefined>()
const isOpen = ref(false)
let escapeHandle: EscapeLayerHandle | null = null
let focusToken = 0

provide(DIALOG_CONTEXT_KEY, {
  setTitleId: (id) => {
    titleId.value = id
  },
})

const labelledBy = computed(() => props.ariaLabelledby ?? titleId.value)

const rootStyle = computed<StyleValue>(() =>
  props.maxWidth ? { '--vfk-dialog-max-width': props.maxWidth } : undefined,
)

const effectiveCloseOnBackdrop = computed(() => {
  if (props.type === 'non-modal') {
    return false
  }
  return props.closeOnBackdrop ?? props.type === 'modal'
})

const effectiveCloseOnEscape = computed(() => props.closeOnEscape ?? props.type === 'modal')

const shouldRegisterEscape = computed(
  () => props.type === 'modal' || props.type === 'alert' || effectiveCloseOnEscape.value,
)

/** 按标准事件路径识别官方遮罩点击，避免访问 shadowRoot */
function isBackdropClick(event: MouseEvent, host: HTMLElement): boolean {
  const path = typeof event.composedPath === 'function' ? event.composedPath() : []
  if (path.length === 0) {
    return event.target === host
  }
  const origin = path[0]
  if (!(origin instanceof Element) || origin.tagName !== 'DIALOG') {
    return false
  }
  if (host.contains(origin)) {
    return false
  }
  return path[2] === host
}

function handleClickCapture(event: MouseEvent) {
  const host = el.value
  if (!isOpen.value || !host || !isBackdropClick(event, host)) {
    return
  }
  if (!effectiveCloseOnBackdrop.value) {
    event.stopPropagation()
    return
  }
  if (props.type === 'alert') {
    event.stopPropagation()
    host.hide()
  }
}

function focusInitialElement() {
  if (typeof document === 'undefined') {
    return
  }
  const host = el.value
  if (!isOpen.value || !host || !host.isConnected) {
    return
  }
  const target =
    host.querySelector<HTMLElement>('[autofocus]:not([disabled]):not([aria-disabled="true"])') ??
    host.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
  target?.focus({ preventScroll: true })
}

function unregisterEscapeLayer() {
  escapeHandle?.unregister()
  escapeHandle = null
}

function consumeEscape(event: KeyboardEvent): boolean {
  if (!isOpen.value || !shouldRegisterEscape.value) {
    return false
  }
  if (!effectiveCloseOnEscape.value) {
    event.preventDefault()
    return true
  }
  if (props.type === 'modal') {
    // modal 不调 preventDefault()，以保留原生 <dialog> 的 Escape -> cancel 关闭流程
    return true
  }
  event.preventDefault()
  el.value?.hide()
  return true
}

function syncEscapeLayer() {
  if (!isOpen.value || !shouldRegisterEscape.value) {
    unregisterEscapeLayer()
    return
  }
  if (escapeHandle) {
    return
  }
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
  if (consumeEscape(event)) {
    event.stopPropagation()
    markEscapeHandled(event)
  }
}

/** 将受控 modelValue 同步到底层 fluent-dialog 的打开状态 */
function applyOpen(open: boolean) {
  const node = el.value
  if (!node || open === isOpen.value) {
    return
  }
  isOpen.value = open
  if (open) {
    node.show()
  } else {
    focusToken += 1
    node.hide()
  }
}

function handleToggle(event: Event) {
  // 只认官方元素自身派发的 toggle，忽略内部嵌套组件冒泡上来的同名事件
  if (event.target !== el.value) {
    return
  }
  const detail = (event as CustomEvent<{ newState?: string }>).detail
  const open = detail?.newState === 'open'
  if (open === isOpen.value) {
    return
  }
  if (!open) {
    focusToken += 1
  }
  isOpen.value = open
  emit('update:modelValue', open)
  emit('open-change', open, event)
}

watch([isOpen, shouldRegisterEscape], syncEscapeLayer, { immediate: true })
watch(
  () => props.focusKey,
  async (next, prev) => {
    if (!isOpen.value || next === undefined || next === prev) {
      return
    }
    const token = ++focusToken
    await nextTick()
    if (token !== focusToken || !isOpen.value) {
      return
    }
    focusInitialElement()
  },
  { flush: 'post' },
)
onMounted(() => applyOpen(Boolean(props.modelValue)))
watch(() => props.modelValue, (next) => applyOpen(Boolean(next)), { flush: 'post' })

onBeforeUnmount(() => {
  focusToken += 1
  unregisterEscapeLayer()
  if (isOpen.value) {
    el.value?.hide()
  }
})

defineExpose({
  el,
  /** 命令式打开，由底层 toggle 事件回写 v-model */
  show: () => {
    if (!isOpen.value) {
      el.value?.show()
    }
  },
  /** 命令式关闭，由底层 toggle 事件回写 v-model */
  hide: () => {
    if (isOpen.value) {
      el.value?.hide()
    }
  },
})
</script>

<template>
  <fluent-dialog
    ref="el"
    :style="rootStyle"
    :type.attr="type"
    :data-vfk-tone="tone === 'danger' ? 'danger' : undefined"
    :aria-label.attr="ariaLabel"
    :aria-labelledby.attr="ariaLabel ? undefined : labelledBy"
    :aria-describedby.attr="ariaDescribedby"
    @click.capture="handleClickCapture"
    @keydown="handleKeydown"
    @toggle="handleToggle"
  >
    <slot />
  </fluent-dialog>
</template>
