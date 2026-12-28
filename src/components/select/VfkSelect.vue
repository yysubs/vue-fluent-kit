<script setup lang="ts" generic="TMultiple extends boolean = false">
import '@fluentui/web-components/dropdown.js'
import '@fluentui/web-components/listbox.js'
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, watch, type Ref } from 'vue'
import { isComposingKeyEvent } from '../../utils/escape-stack'
import { registerOpenOverlay, type OverlayMutexHandle } from '../../utils/overlay-mutex'
import { SELECT_CONTEXT_KEY } from './context'
import type { SelectModelValue, VfkSelectProps } from './types'

interface FluentOptionElement extends HTMLElement {
  value: string
  selected: boolean
  disabled?: boolean
}

interface FluentDropdownElement extends HTMLElement {
  value: string | null
  open?: boolean
  control?: { value?: string } | null
  listbox?: HTMLElement & { hidePopover?: () => void }
  options?: FluentOptionElement[]
  selectedOptions?: FluentOptionElement[]
  enabledOptions?: FluentOptionElement[]
  selectOption: (index?: number, shouldEmit?: boolean) => void
  focus: () => void
  blur: () => void
}

const props = withDefaults(defineProps<VfkSelectProps<TMultiple>>(), {
  modelValue: undefined,
  appearance: 'outline',
  size: 'medium',
  placeholder: undefined,
  disabled: false,
  required: false,
  name: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: SelectModelValue<TMultiple>]
  change: [value: SelectModelValue<TMultiple>, event: Event]
}>()

defineSlots<{
  /** 下拉选项列表（放置 VfkOption） */
  default?: () => unknown
  /** 自定义右侧展开箭头图标 */
  indicator?: () => unknown
}>()

const el = ref<FluentDropdownElement | null>(null)
let mutexHandle: OverlayMutexHandle | null = null
let isUnmounted = false

// Vue 对泛型布尔 prop 生成 type: null，模板写 multiple 时传入空字符串 ''
const isMultiple = computed(() => {
  const raw: unknown = props.multiple
  return raw === true || raw === '' || raw === 'multiple'
})

/** 官方 fluent-dropdown 默认即为 outline，未传 appearance 属性时呈现描边样式 */
const nativeAppearance = computed(() =>
  props.appearance === 'outline' ? undefined : props.appearance,
)

provide(SELECT_CONTEXT_KEY, {
  modelValue: computed(() => props.modelValue as SelectModelValue | undefined),
  multiple: isMultiple,
})

function getAllOptions(): FluentOptionElement[] {
  if (!el.value) {
    return []
  }
  if (Array.isArray(el.value.options) && el.value.options.length > 0) {
    return el.value.options
  }
  return Array.from(el.value.querySelectorAll('fluent-option')) as FluentOptionElement[]
}

function readMultipleValues(): string[] {
  if (!el.value) {
    return []
  }
  const selected =
    Array.isArray(el.value.selectedOptions) && el.value.selectedOptions.length > 0
      ? el.value.selectedOptions
      : getAllOptions().filter((option) => option.selected)
  return selected.map((option) => option.value)
}

/** 将底层选项选中态与受控 modelValue 保持同步 */
function syncSelectedValue() {
  if (props.modelValue === undefined || !el.value) {
    return
  }
  if (isMultiple.value) {
    const targetValues = Array.isArray(props.modelValue)
      ? props.modelValue
      : props.modelValue === ''
        ? []
        : [props.modelValue]
    const selectedSet = new Set(targetValues)
    for (const option of getAllOptions()) {
      option.selected = selectedSet.has(option.value)
    }
    return
  }
  const singleValue = Array.isArray(props.modelValue)
    ? (props.modelValue[0] ?? '')
    : props.modelValue
  if (el.value.listbox && el.value.control) {
    const enabled = el.value.enabledOptions ?? []
    const idx = enabled.findIndex((option) => option.value === singleValue)
    el.value.selectOption(idx, false)
    return
  }
  for (const option of getAllOptions()) {
    option.selected = option.value === singleValue
  }
}

/** 官方 listbox 切换 multiple 时会通过异步队列重置 option.selected，这里多轮微任务复核以维持受控值 */
function scheduleSyncSelectedValue(forceMicrotask = false) {
  syncSelectedValue()
  if (!isMultiple.value && !forceMicrotask) {
    return
  }
  void nextTick(() => {
    if (!isUnmounted) {
      syncSelectedValue()
    }
  })
  void Promise.resolve()
    .then(() => Promise.resolve())
    .then(() => {
      if (!isUnmounted) {
        syncSelectedValue()
      }
    })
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

onMounted(() => scheduleSyncSelectedValue(false))
onBeforeUnmount(() => {
  isUnmounted = true
  unregisterMutex()
})
watch(() => props.modelValue, () => scheduleSyncSelectedValue(false), {
  flush: 'post',
  deep: true,
})
watch(isMultiple, () => scheduleSyncSelectedValue(true), {
  flush: 'post',
})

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
  if (isMultiple.value) {
    const next = readMultipleValues() as SelectModelValue<TMultiple>
    emit('update:modelValue', next)
    emit('change', next, event)
    void nextTick(syncSelectedValue)
    return
  }
  const next = (el.value?.value ?? '') as SelectModelValue<TMultiple>
  emit('update:modelValue', next)
  emit('change', next, event)
  void nextTick(syncSelectedValue)
}

defineExpose({
  el: el as Ref<HTMLElement | null>,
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
    :multiple.attr="isMultiple ? '' : undefined"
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
