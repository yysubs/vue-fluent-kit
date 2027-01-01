<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, Teleport, watch } from 'vue'
import {
  isComposingKeyEvent,
  matchesPopoverOpen,
  registerEscapeLayer,
  type EscapeLayerHandle,
} from '../../utils/escape-stack'
import {
  computeFloatingPosition,
  resolveAnchorRect,
  type PhysicalPlacement,
} from '../../utils/floating-position'
import type {
  MessageBubbleCloseReason,
  MessageBubbleRole,
  VfkMessageBubbleProps,
} from './types'

const DEFAULT_DURATION_MS = 1800
const VIEWPORT_MARGIN = 8
const ARROW_SIZE = 8
const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'])

const props = withDefaults(defineProps<VfkMessageBubbleProps>(), {
  modelValue: false,
  anchor: null,
  message: '',
  intent: 'neutral',
  placement: 'top',
  withArrow: true,
  offset: 6,
  duration: DEFAULT_DURATION_MS,
  closeOnInteract: true,
  closeOnEscape: true,
  teleport: true,
  teleportTo: undefined,
  role: undefined,
  surfaceClass: undefined,
  surfaceStyle: undefined,
  ariaLabel: undefined,
  triggerKey: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [open: boolean]
  close: [reason: MessageBubbleCloseReason]
}>()

defineSlots<{
  /** 自定义气泡正文内容，优先于 message */
  default?: () => unknown
  /** 自定义前置状态图标，覆盖内置语义图标 */
  icon?: () => unknown
}>()

const surfaceEl = ref<HTMLDivElement | null>(null)
const resolvedPlacement = ref<PhysicalPlacement>('top')
const positionStyle = ref<Record<string, string>>({
  top: '0px',
  left: '0px',
  visibility: 'hidden',
})

const hasValidAnchor = computed(() => {
  if (!props.modelValue || !props.anchor) {
    return false
  }
  return resolveAnchorRect(props.anchor) !== null
})

function resolveTeleportTarget(): string | HTMLElement {
  const target = props.teleportTo
  if (typeof HTMLElement !== 'undefined' && target instanceof HTMLElement) {
    return target.isConnected ? target : 'body'
  }
  if (typeof target === 'string') {
    const trimmed = target.trim()
    if (!trimmed) {
      return 'body'
    }
    if (typeof document === 'undefined' || document.querySelector(trimmed)) {
      return trimmed
    }
    return 'body'
  }
  return 'body'
}

const resolvedRole = computed<MessageBubbleRole>(() => {
  if (props.role) {
    return props.role
  }
  return props.intent === 'warning' || props.intent === 'error' ? 'alert' : 'status'
})

const liveMode = computed<'polite' | 'assertive'>(() =>
  resolvedRole.value === 'alert' ? 'assertive' : 'polite',
)

let autoCloseTimer: number | undefined
let resizeObserver: ResizeObserver | undefined
let escapeHandle: EscapeLayerHandle | null = null
let interactListenersAttached = false
let lifecycleToken = 0
let pendingOpenToken = 0

function supportsPopoverApi(el: HTMLElement): boolean {
  return typeof el.showPopover === 'function' && typeof el.hidePopover === 'function'
}

function openPopoverLayer(forcePromote = false) {
  const surface = surfaceEl.value
  if (!surface || !surface.isConnected || !supportsPopoverApi(surface)) {
    return
  }
  const openState = matchesPopoverOpen(surface)
  if (openState === true) {
    if (!forcePromote) {
      return
    }
    // 先隐藏再显示，确保复用的气泡重新进入 Top Layer 最顶层（高于新打开的模态 dialog）
    try {
      surface.hidePopover()
    } catch {
      // 忽略原生 popover 状态切换瞬间的异常
    }
  }
  try {
    surface.showPopover()
  } catch {
    // 兼容不支持手动 popover 或节点刚断开连接的运行环境
  }
}

function closePopoverLayer() {
  const surface = surfaceEl.value
  if (!surface || !supportsPopoverApi(surface)) {
    return
  }
  if (matchesPopoverOpen(surface) === false) {
    return
  }
  try {
    surface.hidePopover()
  } catch {
    // 忽略原生 popover 已处于关闭态时抛出的异常
  }
}

function resolveDuration(): number {
  const value = props.duration
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return DEFAULT_DURATION_MS
  }
  return value
}

function clearAutoClose() {
  if (autoCloseTimer === undefined || typeof window === 'undefined') {
    autoCloseTimer = undefined
    return
  }
  window.clearTimeout(autoCloseTimer)
  autoCloseTimer = undefined
}

function scheduleAutoClose() {
  clearAutoClose()
  if (typeof window === 'undefined' || !props.modelValue || !hasValidAnchor.value) {
    return
  }
  const duration = resolveDuration()
  if (duration === 0) {
    return
  }
  autoCloseTimer = window.setTimeout(() => {
    autoCloseTimer = undefined
    close('timeout')
  }, duration)
}

function close(reason: MessageBubbleCloseReason = 'programmatic') {
  pendingOpenToken = 0
  clearAutoClose()
  closePopoverLayer()
  detachAllListeners()
  if (!props.modelValue) {
    return
  }
  emit('update:modelValue', false)
  emit('close', reason)
}

function updatePosition() {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return
  }
  const surface = surfaceEl.value
  const rect = resolveAnchorRect(props.anchor)
  if (!surface || !rect) {
    positionStyle.value = { top: '0px', left: '0px', visibility: 'hidden' }
    return
  }
  const rtlSource =
    typeof Element !== 'undefined' && props.anchor instanceof Element
      ? props.anchor
      : document.documentElement
  const result = computeFloatingPosition({
    anchor: rect,
    surfaceWidth: surface.offsetWidth,
    surfaceHeight: surface.offsetHeight,
    viewportWidth: document.documentElement.clientWidth || window.innerWidth,
    viewportHeight: document.documentElement.clientHeight || window.innerHeight,
    placement: props.placement ?? 'top',
    rtl: getComputedStyle(rtlSource).direction === 'rtl',
    offset: props.offset ?? 6,
    withArrow: Boolean(props.withArrow),
    arrowSize: ARROW_SIZE,
    viewportMargin: VIEWPORT_MARGIN,
  })
  resolvedPlacement.value = result.placement
  positionStyle.value = {
    top: `${result.top}px`,
    left: `${result.left}px`,
    visibility: 'visible',
    '--vfk-bubble-arrow-x': `${result.arrowX}px`,
    '--vfk-bubble-arrow-y': `${result.arrowY}px`,
  }
}

function handleInteractPointerDown(event: PointerEvent) {
  if (!props.closeOnInteract) {
    return
  }
  const target = event.target as Node | null
  if (target && surfaceEl.value?.contains(target)) {
    return
  }
  close('interact')
}

function handleInteractScroll() {
  if (props.closeOnInteract) {
    close('interact')
    return
  }
  updatePosition()
}

function handleInteractKeydown(event: KeyboardEvent) {
  if (!props.closeOnInteract) {
    return
  }
  if (event.key === 'Escape' || MODIFIER_KEYS.has(event.key) || isComposingKeyEvent(event)) {
    return
  }
  close('interact')
}

function handleWindowBlur() {
  if (!props.closeOnInteract) {
    return
  }
  close('interact')
}

function unregisterEscapeLayer() {
  escapeHandle?.unregister()
  escapeHandle = null
}

function syncEscapeLayer() {
  if (!props.modelValue || !hasValidAnchor.value || !props.closeOnEscape) {
    unregisterEscapeLayer()
    return
  }
  if (escapeHandle) {
    return
  }
  escapeHandle = registerEscapeLayer((event) => {
    if (!props.modelValue || !props.closeOnEscape) {
      return false
    }
    event.preventDefault()
    close('escape')
    return true
  })
}

function attachPositionListeners() {
  if (typeof window === 'undefined') {
    return
  }
  window.addEventListener('resize', updatePosition)
  window.addEventListener('scroll', handleInteractScroll, true)
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver?.disconnect()
    resizeObserver = new ResizeObserver(() => updatePosition())
    if (surfaceEl.value) {
      resizeObserver.observe(surfaceEl.value)
    }
    if (typeof Element !== 'undefined' && props.anchor instanceof Element) {
      resizeObserver.observe(props.anchor)
    }
  }
}

function attachInteractListeners() {
  if (interactListenersAttached || typeof document === 'undefined' || typeof window === 'undefined') {
    return
  }
  interactListenersAttached = true
  document.addEventListener('pointerdown', handleInteractPointerDown, true)
  document.addEventListener('keydown', handleInteractKeydown, true)
  window.addEventListener('blur', handleWindowBlur)
}

function detachAllListeners() {
  unregisterEscapeLayer()
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', updatePosition)
    window.removeEventListener('scroll', handleInteractScroll, true)
    window.removeEventListener('blur', handleWindowBlur)
  }
  if (typeof document !== 'undefined' && interactListenersAttached) {
    document.removeEventListener('pointerdown', handleInteractPointerDown, true)
    document.removeEventListener('keydown', handleInteractKeydown, true)
  }
  interactListenersAttached = false
  resizeObserver?.disconnect()
  resizeObserver = undefined
}

watch(
  () => [props.modelValue, hasValidAnchor.value] as const,
  async ([open, valid], _previous, onCleanup) => {
    const token = ++lifecycleToken
    let cancelled = false
    onCleanup(() => {
      cancelled = true
      if (pendingOpenToken === token) {
        pendingOpenToken = 0
      }
    })
    if (!open || !valid) {
      pendingOpenToken = 0
      clearAutoClose()
      closePopoverLayer()
      detachAllListeners()
      positionStyle.value = { top: '0px', left: '0px', visibility: 'hidden' }
      return
    }
    pendingOpenToken = token
    await nextTick()
    if (cancelled || token !== lifecycleToken || !props.modelValue || !hasValidAnchor.value) {
      if (pendingOpenToken === token) {
        pendingOpenToken = 0
      }
      return
    }
    // 先进入 Top Layer，再读取真实尺寸并展示，避免被模态 dialog 遮挡或测量失准
    openPopoverLayer()
    updatePosition()
    attachPositionListeners()
    if (pendingOpenToken === token) {
      pendingOpenToken = 0
    }
    syncEscapeLayer()
    scheduleAutoClose()
    // 延后一轮微任务再绑定全局交互监听，避免触发气泡的当次点击或按键误关气泡
    await nextTick()
    if (cancelled || token !== lifecycleToken || !props.modelValue || !hasValidAnchor.value) {
      return
    }
    attachInteractListeners()
  },
  { immediate: true },
)

watch(
  () =>
    [
      props.anchor,
      props.placement,
      props.offset,
      props.withArrow,
      props.teleport,
      props.teleportTo,
      props.message,
      props.intent,
      props.triggerKey,
    ] as const,
  async ([anchor, , , , teleport, teleportTo, , , triggerKey], previous, onCleanup) => {
    if (!props.modelValue || !hasValidAnchor.value || pendingOpenToken === lifecycleToken) {
      return
    }
    const token = lifecycleToken
    let cancelled = false
    onCleanup(() => {
      cancelled = true
    })
    await nextTick()
    if (cancelled || token !== lifecycleToken || !props.modelValue || !hasValidAnchor.value) {
      return
    }
    const teleportChanged =
      !previous || teleport !== previous[4] || teleportTo !== previous[5]
    const triggerChanged =
      !previous || anchor !== previous[0] || triggerKey !== previous[8]
    if (teleportChanged || triggerChanged) {
      openPopoverLayer(triggerChanged)
    }
    updatePosition()
    if (!previous || anchor !== previous[0] || teleportChanged) {
      attachPositionListeners()
    }
  },
)

watch(
  () => [props.anchor, props.message, props.intent, props.duration, props.triggerKey],
  () => {
    if (!props.modelValue || !hasValidAnchor.value) {
      return
    }
    scheduleAutoClose()
  },
)

watch(
  () => props.closeOnEscape,
  () => {
    syncEscapeLayer()
  },
)

onBeforeUnmount(() => {
  lifecycleToken += 1
  pendingOpenToken = 0
  clearAutoClose()
  closePopoverLayer()
  detachAllListeners()
})

defineExpose({
  el: surfaceEl,
  updatePosition,
  close: () => close('programmatic'),
})
</script>

<template>
  <Teleport v-if="hasValidAnchor" :to="resolveTeleportTarget()" :disabled="!teleport">
    <div
      ref="surfaceEl"
      popover="manual"
      :role="resolvedRole"
      :aria-live="liveMode"
      :aria-label="ariaLabel"
      class="vfk-message-bubble"
      :class="[`vfk-message-bubble--${intent}`, surfaceClass]"
      :data-placement="resolvedPlacement"
      :style="[surfaceStyle, positionStyle]"
    >
      <span v-if="withArrow" class="vfk-message-bubble__arrow" aria-hidden="true" />
      <span v-if="$slots.icon || intent !== 'neutral'" class="vfk-message-bubble__icon" aria-hidden="true">
        <slot name="icon">
          <svg v-if="intent === 'info'" width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.4" />
            <path d="M8 7v4M8 4.9v.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          <svg v-else-if="intent === 'success'" width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.4" />
            <path d="m5.2 8.2 1.9 1.9 3.8-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <svg v-else-if="intent === 'warning'" width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M7.14 2.5a1 1 0 0 1 1.72 0l5.6 9.6A1 1 0 0 1 13.6 13.6H2.4a1 1 0 0 1-.86-1.5l5.6-9.6Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" />
            <path d="M8 6.1v3.3M8 11.1v.2" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" />
          </svg>
          <svg v-else-if="intent === 'error'" width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.4" />
            <path d="m5.6 5.6 4.8 4.8m0-4.8-4.8 4.8" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" />
          </svg>
        </slot>
      </span>
      <span class="vfk-message-bubble__text">
        <slot>{{ message }}</slot>
      </span>
    </div>
  </Teleport>
</template>
