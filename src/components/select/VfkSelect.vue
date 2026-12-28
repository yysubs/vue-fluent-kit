<script setup lang="ts">
import '@fluentui/web-components/dropdown.js'
import '@fluentui/web-components/listbox.js'
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { isComposingKeyEvent } from '../../utils/escape-stack'
import { registerOpenOverlay, type OverlayMutexHandle } from '../../utils/overlay-mutex'
import { SELECT_CONTEXT_KEY } from './context'
import type { VfkSelectProps } from './types'

interface FluentOptionElement extends HTMLElement {
  value: string
  selected: boolean
  disabled?: boolean
}

interface FluentDropdownElement extends HTMLElement {
  value: string | null
  open?: boolean
  listbox?: HTMLElement & { hidePopover?: () => void }
  enabledOptions?: FluentOptionElement[]
  selectOption: (index?: number, shouldEmit?: boolean) => void
  focus: () => void
  blur: () => void
}

const props = withDefaults(defineProps<VfkSelectProps>(), {
  modelValue: undefined,
  appearance: 'outline',
  size: 'medium',
  placeholder: undefined,
  disabled: false,
  required: false,
  name: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string, event: Event]
}>()

defineSlots<{
  /** 下拉选项列表（放置 VfkOption） */
  default?: () => unknown
  /** 自定义右侧展开箭头图标 */
  indicator?: () => unknown
}>()

const el = ref<FluentDropdownElement | null>(null)
let mutexHandle: OverlayMutexHandle | null = null

/** 官方 fluent-dropdown 默认即为 outline，未传 appearance 属性时呈现描边样式 */
const nativeAppearance = computed(() =>
  props.appearance === 'outline' ? undefined : props.appearance,
)

provide(SELECT_CONTEXT_KEY, {
  modelValue: computed(() => props.modelValue),
})

/** 将底层选项选中态与受控 modelValue 保持同步 */
function syncSelectedValue() {
  if (props.modelValue === undefined || !el.value) return
  if (el.value.listbox) {
    const enabled = el.value.enabledOptions ?? []
    const idx = enabled.findIndex((option) => option.value === props.modelValue)
    el.value.selectOption(idx, false)
    return
  }
  const options = Array.from(el.value.querySelectorAll('fluent-option')) as FluentOptionElement[]
  for (const option of options) {
    option.selected = option.value === props.modelValue
  }
}

function unregisterMutex() {
  mutexHandle?.unregister()
  mutexHandle = null
}

function closeDropdown() {
  const dropdown = el.value
  if (!dropdown) {
    return
  }
  const listbox = dropdown.listbox ?? dropdown.querySelector<HTMLElement>('fluent-listbox')
  if (listbox && typeof listbox.hidePopover === 'function') {
    try {
      listbox.hidePopover()
    } catch {
      // 忽略原生 popover 已处于关闭态时抛出的异常
    }
  }
  if (dropdown.open) {
    dropdown.open = false
  }
}

function handleToggle(event: Event) {
  const state = (event as ToggleEvent).newState
  if (state === 'open') {
    unregisterMutex()
    mutexHandle = registerOpenOverlay({
      getAnchor: () => el.value,
      getSurface: () => el.value?.listbox ?? el.value?.querySelector('fluent-listbox') ?? null,
      close: closeDropdown,
    })
    return
  }
  if (state === 'closed') {
    unregisterMutex()
  }
}

onMounted(syncSelectedValue)
onBeforeUnmount(unregisterMutex)
watch(() => props.modelValue, syncSelectedValue, { flush: 'post' })

let escapeOpenEvent: KeyboardEvent | null = null

function handleKeydownCapture(event: KeyboardEvent) {
  if (
    event.key === 'Escape' &&
    !props.disabled &&
    !isComposingKeyEvent(event) &&
    Boolean(el.value?.open)
  ) {
    escapeOpenEvent = event
  }
}

function handleKeydown(event: KeyboardEvent) {
  const openedOnEscape = escapeOpenEvent === event
  if (openedOnEscape) {
    escapeOpenEvent = null
  }
  if (
    event.key !== 'Escape' ||
    props.disabled ||
    event.defaultPrevented ||
    isComposingKeyEvent(event)
  ) {
    return
  }
  if (openedOnEscape || Boolean(el.value?.open)) {
    event.preventDefault()
    event.stopPropagation()
  }
}

function handleChange(event: Event) {
  if (props.disabled) {
    syncSelectedValue()
    return
  }
  const next = el.value?.value ?? ''
  emit('update:modelValue', next)
  emit('change', next, event)
  void nextTick(syncSelectedValue)
}

defineExpose({
  el,
  focus: () => el.value?.focus(),
  blur: () => el.value?.blur(),
})
</script>

<template>
  <!-- 显式置空 initial-display，避免 Chromium @scope 伪元素把 placeholder 叠画在已挂载的 control 按钮上 -->
  <fluent-dropdown
    ref="el"
    initial-display=""
    :type.attr="'dropdown'"
    :appearance="nativeAppearance"
    :size="size"
    :placeholder.attr="placeholder"
    :disabled.attr="disabled ? '' : undefined"
    :required.attr="required ? '' : undefined"
    :name.attr="name"
    @keydown.capture="handleKeydownCapture"
    @keydown="handleKeydown"
    @change="handleChange"
  >
    <fluent-listbox @toggle="handleToggle">
      <slot />
    </fluent-listbox>
    <span v-if="$slots.indicator" slot="indicator" class="vfk-slot-inline">
      <slot name="indicator" />
    </span>
  </fluent-dropdown>
</template>
