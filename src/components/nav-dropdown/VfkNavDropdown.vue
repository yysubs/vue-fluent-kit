<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import VfkPopover from '../popover/VfkPopover.vue'
import type { PopoverSurfaceClass } from '../popover/types'
import type { VfkNavDropdownProps } from './types'

interface VfkPopoverExpose {
  el: HTMLElement | null
  triggerEl: HTMLElement | null
  surfaceEl: HTMLElement | null
  updatePosition: () => void
}

const MENU_ITEM_SELECTOR =
  '.vfk-nav-dropdown__item:not(:disabled):not([aria-disabled="true"]), a[href]:not([aria-disabled="true"]), button:not(:disabled):not([aria-disabled="true"])'
/** 悬停展开后忽略紧随点击反向关闭的时间窗口（ms） */
const HOVER_CLICK_GUARD_MS = 300

const props = withDefaults(defineProps<VfkNavDropdownProps>(), {
  modelValue: undefined,
  label: undefined,
  href: undefined,
  target: undefined,
  rel: undefined,
  active: false,
  disabled: false,
  placement: 'bottom-start',
  offset: 4,
  hoverCloseDelay: 160,
  touchFirstTapOpens: true,
  closeOnSelect: true,
  teleport: false,
  surfaceClass: undefined,
  surfaceStyle: undefined,
  ariaLabel: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [open: boolean]
  'open-change': [open: boolean, event?: Event]
  'trigger-click': [event: MouseEvent]
}>()

defineSlots<{
  /** 自定义触发元素（如 RouterLink 或原生 <a>） */
  trigger?: (props: { open: boolean; close: () => void }) => unknown
  /** 默认触发器前置图标 */
  start?: () => unknown
  /** 下拉面板内容（推荐放置 VfkNavDropdownItem 或原生 <a>） */
  default?: (props: { close: () => void }) => unknown
}>()

const popoverRef = ref<VfkPopoverExpose | null>(null)
const menuRef = ref<HTMLDivElement | null>(null)
const uncontrolledOpen = ref(false)
let lastPointerType = ''
let openedBeforeTouch = false
let focusRequestId = 0
let hoverOpenedAt = 0

const el = computed(() => popoverRef.value?.el ?? null)
const currentOpen = computed(() =>
  props.modelValue !== undefined ? props.modelValue : uncontrolledOpen.value,
)
const resolvedRel = computed(
  () => props.rel ?? (props.target === '_blank' ? 'noopener noreferrer' : undefined),
)
const resolvedSurfaceClass = computed<PopoverSurfaceClass>(() => {
  const extra = props.surfaceClass
  if (!extra) {
    return 'vfk-nav-dropdown__surface'
  }
  if (Array.isArray(extra)) {
    return ['vfk-nav-dropdown__surface', ...extra]
  }
  return ['vfk-nav-dropdown__surface', extra as string | Record<string, boolean>]
})

function setOpen(next: boolean, event?: Event) {
  if (next && props.disabled) {
    return
  }
  if (next === currentOpen.value) {
    return
  }
  if (!next) {
    hoverOpenedAt = 0
    focusRequestId += 1
  }
  if (props.modelValue === undefined) {
    uncontrolledOpen.value = next
  }
  emit('update:modelValue', next)
  emit('open-change', next, event)
}

function toggle() {
  setOpen(!currentOpen.value)
}

function close() {
  setOpen(false)
}

function open() {
  setOpen(true)
}

watch(
  () => props.disabled,
  (next) => {
    if (next && currentOpen.value) {
      setOpen(false)
    }
  },
)

function handlePopoverOpenChange(next: boolean, event?: Event) {
  if (next && !currentOpen.value && event === undefined) {
    hoverOpenedAt = Date.now()
  } else if (!next) {
    hoverOpenedAt = 0
  }
  setOpen(next, event)
}

function getMenuItems(): HTMLElement[] {
  if (!menuRef.value) {
    return []
  }
  return Array.from(menuRef.value.querySelectorAll<HTMLElement>(MENU_ITEM_SELECTOR))
}

function focusMenuItem(index: number) {
  const items = getMenuItems()
  if (items.length === 0) {
    return
  }
  items[(index + items.length) % items.length].focus()
}

async function focusFirstMenuItem() {
  const requestId = ++focusRequestId
  await nextTick()
  if (requestId !== focusRequestId || !currentOpen.value) {
    return
  }
  popoverRef.value?.updatePosition()
  await nextTick()
  if (requestId !== focusRequestId || !currentOpen.value) {
    return
  }
  focusMenuItem(0)
}

function focusTrigger() {
  const container = popoverRef.value?.triggerEl
  if (!container) {
    return
  }
  const target =
    container.querySelector<HTMLElement>('a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])') ??
    (container.firstElementChild instanceof HTMLElement ? container.firstElementChild : null)
  target?.focus()
}

function handleRootPointerDown(event: PointerEvent) {
  const triggerEl = popoverRef.value?.triggerEl
  if (!triggerEl || !triggerEl.contains(event.target as Node | null)) {
    return
  }
  lastPointerType = event.pointerType
  if (event.pointerType === 'touch') {
    openedBeforeTouch = currentOpen.value
  }
}

function handleRootClickCapture(event: MouseEvent) {
  const triggerEl = popoverRef.value?.triggerEl
  if (!triggerEl || !triggerEl.contains(event.target as Node | null)) {
    return
  }
  if (props.disabled) {
    event.preventDefault()
    event.stopImmediatePropagation()
    return
  }
  const target = event.target as HTMLElement | null
  const triggerLink = target?.closest<HTMLAnchorElement>('a[href]') ?? null
  const isTriggerLink = Boolean(triggerLink && triggerEl.contains(triggerLink))
  const isTouchPointer = lastPointerType === 'touch'
  const isTouch =
    isTouchPointer ||
    (lastPointerType === '' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: none)').matches &&
      event.detail > 0)
  const wasOpenBeforeTap = isTouchPointer ? openedBeforeTouch : currentOpen.value
  lastPointerType = ''
  openedBeforeTouch = false

  if (isTriggerLink) {
    if (isTouch && props.touchFirstTapOpens && !wasOpenBeforeTap) {
      event.preventDefault()
      event.stopPropagation()
      setOpen(true, event)
      return
    }
    emit('trigger-click', event)
    setOpen(false, event)
    return
  }

  if (
    !isTouch &&
    currentOpen.value &&
    hoverOpenedAt > 0 &&
    Date.now() - hoverOpenedAt < HOVER_CLICK_GUARD_MS
  ) {
    hoverOpenedAt = 0
    emit('trigger-click', event)
    return
  }
  hoverOpenedAt = 0

  const nextOpen = isTouch ? !wasOpenBeforeTap : !currentOpen.value
  emit('trigger-click', event)
  setOpen(nextOpen, event)
}

function handleRootKeydown(event: KeyboardEvent) {
  lastPointerType = ''
  const triggerEl = popoverRef.value?.triggerEl
  if (!triggerEl || !triggerEl.contains(event.target as Node | null)) {
    return
  }
  if (props.disabled || event.key !== 'ArrowDown') {
    return
  }
  event.preventDefault()
  if (!currentOpen.value) {
    setOpen(true, event)
    void focusFirstMenuItem()
  } else {
    focusMenuItem(0)
  }
}

onBeforeUnmount(() => {
  focusRequestId += 1
})

function handleMenuKeydown(event: KeyboardEvent) {
  const items = getMenuItems()
  if (items.length === 0) {
    return
  }
  const current = (event.target as HTMLElement | null)?.closest<HTMLElement>(MENU_ITEM_SELECTOR)
  const index = current ? items.indexOf(current) : -1
  let next: number

  switch (event.key) {
    case 'ArrowDown':
      next = index + 1
      break
    case 'ArrowUp':
      next = index <= 0 ? items.length - 1 : index - 1
      break
    case 'Home':
      next = 0
      break
    case 'End':
      next = items.length - 1
      break
    default:
      return
  }

  event.preventDefault()
  focusMenuItem(next)
}

function handleMenuClick(event: MouseEvent) {
  if (!props.closeOnSelect || !menuRef.value) {
    return
  }
  const target = event.target as HTMLElement | null
  const item = target?.closest<HTMLElement>('a, button, [data-vfk-nav-item]')
  if (!item || !menuRef.value.contains(item)) {
    return
  }
  if (item.matches(':disabled, [aria-disabled="true"]')) {
    return
  }
  setOpen(false, event)
}

defineExpose({
  el,
  open,
  close,
  toggle,
  updatePosition: () => popoverRef.value?.updatePosition(),
  focus: focusTrigger,
})
</script>

<template>
  <VfkPopover
    ref="popoverRef"
    class="vfk-nav-dropdown"
    :class="{ 'vfk-nav-dropdown--open': currentOpen }"
    :model-value="currentOpen"
    :placement="placement"
    :offset="offset"
    :open-on-hover="!disabled"
    :open-on-click="false"
    :hover-close-delay="hoverCloseDelay"
    :teleport="teleport"
    role="region"
    size="small"
    :aria-label="ariaLabel ?? label"
    :surface-class="resolvedSurfaceClass"
    :surface-style="surfaceStyle"
    @open-change="handlePopoverOpenChange"
    @pointerdown.capture="handleRootPointerDown"
    @click.capture="handleRootClickCapture"
    @keydown="handleRootKeydown"
  >
    <template v-if="$slots.trigger">
      <slot name="trigger" :open="currentOpen" :close="close" />
    </template>
    <a
      v-else-if="href && !disabled"
      class="vfk-nav-dropdown__trigger"
      :class="{ 'vfk-nav-dropdown__trigger--active': active }"
      :href="href"
      :target="target"
      :rel="resolvedRel"
      :aria-current="active ? 'page' : undefined"
    >
      <span v-if="$slots.start" class="vfk-nav-dropdown__start"><slot name="start" /></span>
      <span class="vfk-nav-dropdown__label">{{ label }}</span>
      <svg
        class="vfk-nav-dropdown__chevron"
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2.5 4.5 6 8l3.5-3.5"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </a>
    <button
      v-else
      type="button"
      class="vfk-nav-dropdown__trigger"
      :class="{
        'vfk-nav-dropdown__trigger--active': active,
        'vfk-nav-dropdown__trigger--disabled': disabled,
      }"
      :disabled="disabled"
      :aria-current="active ? 'page' : undefined"
    >
      <span v-if="$slots.start" class="vfk-nav-dropdown__start"><slot name="start" /></span>
      <span class="vfk-nav-dropdown__label">{{ label }}</span>
      <svg
        class="vfk-nav-dropdown__chevron"
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2.5 4.5 6 8l3.5-3.5"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <template #content>
      <div
        ref="menuRef"
        class="vfk-nav-dropdown__menu"
        @click="handleMenuClick"
        @keydown="handleMenuKeydown"
      >
        <slot :close="close" />
      </div>
    </template>
  </VfkPopover>
</template>
