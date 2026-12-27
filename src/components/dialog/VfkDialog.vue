<script setup lang="ts">
import '@fluentui/web-components/dialog.js'
import { computed, onBeforeUnmount, onMounted, provide, ref, watch, type StyleValue } from 'vue'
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

const props = withDefaults(defineProps<VfkDialogProps>(), {
  modelValue: false,
  type: 'modal',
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

provide(DIALOG_CONTEXT_KEY, {
  setTitleId: (id) => {
    titleId.value = id
  },
})

const labelledBy = computed(() => props.ariaLabelledby ?? titleId.value)

const rootStyle = computed<StyleValue>(() =>
  props.maxWidth ? { '--vfk-dialog-max-width': props.maxWidth } : undefined,
)

function unregisterEscapeLayer() {
  escapeHandle?.unregister()
  escapeHandle = null
}

function consumeEscape(event: KeyboardEvent): boolean {
  if (!isOpen.value || (props.type !== 'modal' && props.type !== 'alert')) {
    return false
  }
  if (props.type === 'alert') {
    event.preventDefault()
  }
  // modal 不调 preventDefault()，以保留原生 <dialog> 的 Escape -> cancel 关闭流程
  return true
}

function syncEscapeLayer() {
  if (!isOpen.value || (props.type !== 'modal' && props.type !== 'alert')) {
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
  if (consumeEscape(event)) {
    event.stopPropagation()
    markEscapeHandled(event)
  }
}

/** 将受控 modelValue 同步到底层 fluent-dialog 的打开状态 */
function applyOpen(open: boolean) {
  const node = el.value
  if (!node || open === isOpen.value) return
  isOpen.value = open
  if (open) {
    node.show()
  } else {
    node.hide()
  }
}

function handleToggle(event: Event) {
  // 只认官方元素自身派发的 toggle，忽略内部嵌套组件冒泡上来的同名事件
  if (event.target !== el.value) return
  const detail = (event as CustomEvent<{ newState?: string }>).detail
  const open = detail?.newState === 'open'
  if (open === isOpen.value) return
  isOpen.value = open
  emit('update:modelValue', open)
  emit('open-change', open, event)
}

watch([isOpen, () => props.type], syncEscapeLayer, { immediate: true })
onMounted(() => applyOpen(Boolean(props.modelValue)))
watch(() => props.modelValue, (next) => applyOpen(Boolean(next)), { flush: 'post' })

onBeforeUnmount(() => {
  unregisterEscapeLayer()
  if (isOpen.value) {
    el.value?.hide()
  }
})

defineExpose({
  el,
  /** 命令式打开，由底层 toggle 事件回写 v-model */
  show: () => {
    if (!isOpen.value) el.value?.show()
  },
  /** 命令式关闭，由底层 toggle 事件回写 v-model */
  hide: () => {
    if (isOpen.value) el.value?.hide()
  },
})
</script>

<template>
  <fluent-dialog
    ref="el"
    :style="rootStyle"
    :type.attr="type"
    :aria-label.attr="ariaLabel"
    :aria-labelledby.attr="ariaLabel ? undefined : labelledBy"
    :aria-describedby.attr="ariaDescribedby"
    @keydown="handleKeydown"
    @toggle="handleToggle"
  >
    <slot />
  </fluent-dialog>
</template>
