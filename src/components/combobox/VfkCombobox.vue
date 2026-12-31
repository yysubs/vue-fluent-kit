<script setup lang="ts">
import '@fluentui/web-components/dropdown.js'
import '@fluentui/web-components/listbox.js'
import '@fluentui/web-components/option.js'
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  watch,
} from 'vue'
import { isComposingKeyEvent } from '../../utils/escape-stack'
import { registerOpenOverlay, type OverlayMutexHandle } from '../../utils/overlay-mutex'
import { SELECT_CONTEXT_KEY } from '../select/context'
import type { VfkComboboxProps } from './types'

interface FluentOptionElement extends HTMLElement {
  value: string
  text: string
  selected: boolean
  disabled: boolean
  freeform?: boolean
}

interface FluentDropdownElement extends HTMLElement {
  value: string | null
  open?: boolean
  control?: HTMLInputElement | null
  listbox?: HTMLElement & { hidePopover?: () => void }
  enabledOptions?: FluentOptionElement[]
  selectOption: (index?: number, shouldEmit?: boolean) => void
  focus: () => void
  blur: () => void
}

const FILTERED_ATTR = 'data-vfk-filtered'
const IME_BLOCKED_KEYS = new Set(['Enter', 'Escape', 'ArrowDown', 'ArrowUp'])

const props = withDefaults(defineProps<VfkComboboxProps>(), {
  modelValue: undefined,
  appearance: 'outline',
  size: 'medium',
  placeholder: undefined,
  disabled: false,
  required: false,
  name: undefined,
  filter: true,
  freeform: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string, event: Event]
  input: [query: string, event: Event]
}>()

defineSlots<{
  /** 下拉选项列表（放置 VfkOption） */
  default?: () => unknown
  /** 自定义右侧展开箭头图标 */
  indicator?: () => unknown
  /** freeform 自定义选项中输入文本前的提示文案 */
  freeform?: () => unknown
}>()

const el = ref<FluentDropdownElement | null>(null)
const uncontrolledValue = ref<string | undefined>(undefined)

/** 父级传入 modelValue 时以其为准，否则使用组件内部记录的选中值 */
const currentValue = computed(() => props.modelValue ?? uncontrolledValue.value)

/** 官方 fluent-dropdown 默认即为 outline，未传 appearance 属性时呈现描边样式 */
const nativeAppearance = computed(() =>
  props.appearance === 'outline' ? undefined : props.appearance,
)

provide(SELECT_CONTEXT_KEY, {
  modelValue: currentValue,
})

let collator: Intl.Collator | undefined
let boundControl: HTMLInputElement | null = null
let hostObserver: MutationObserver | null = null
let mutexHandle: OverlayMutexHandle | null = null
let isComposing = false
let escapeOpenEvent: KeyboardEvent | null = null
let hasKeyboardNavigated = false
let pendingControlText: string | null = null
let isUnmounted = false

/** 与官方 combobox 一致的前缀匹配规则：忽略大小写与重音 */
function matchesQuery(text: string, query: string) {
  collator ??= new Intl.Collator(undefined, { usage: 'search', sensitivity: 'base' })
  return collator.compare(text.substring(0, Math.min(text.length, query.length)), query) === 0
}

/** 官方在 Light DOM 中插入的 input 输入框 */
function getControl() {
  return el.value?.querySelector<HTMLInputElement>('input[slot="control"]') ?? null
}

function getOptions() {
  if (!el.value) {
    return []
  }
  return Array.from(el.value.querySelectorAll('fluent-option')) as FluentOptionElement[]
}

function isFreeformOption(option: FluentOptionElement) {
  return Boolean(option.freeform || option.hasAttribute('freeform'))
}

function syncFreeformOption(option: FluentOptionElement, value: string) {
  option.value = value
  option.hidden = false
  const output = option.querySelector('output')
  if (output) {
    output.textContent = value
  }
}

/**
 * 隐藏与输入文本不匹配的选项，并临时设为不可用，使官方方向键导航与回车选择只落在可见选项上。
 * @param query 输入框当前文本，传空字符串时恢复全部选项
 */
function applyFilter(query: string) {
  const active = props.filter && query !== ''
  for (const option of getOptions()) {
    if (isFreeformOption(option)) {
      continue
    }
    const hide = active && !matchesQuery(option.text, query)
    const wasHidden = option.hasAttribute(FILTERED_ATTR)
    if (hide === wasHidden) {
      continue
    }
    option.toggleAttribute(FILTERED_ATTR, hide)
    option.hidden = hide
    option.disabled = hide || option.hasAttribute('disabled') || props.disabled
  }
}

/** 仅清除被过滤隐藏选项的选中态，避免底层 selectOption 漏清 disabled 项导致值拼接 */
function clearFilteredSelection() {
  for (const option of getOptions()) {
    if (option.hasAttribute(FILTERED_ATTR) && option.selected) {
      option.selected = false
    }
  }
}

/** 将底层选项选中态与当前值保持同步，同时刷新 freeform 选项文本与输入框显示值 */
function syncSelectedValue() {
  const value = currentValue.value
  if (value === undefined || !el.value) {
    return
  }
  if (el.value.listbox && el.value.control) {
    const enabled = el.value.enabledOptions ?? []
    let idx = enabled.findIndex((option) => !isFreeformOption(option) && option.value === value)
    let matchedFreeform = false
    if (idx < 0 && props.freeform && value !== '') {
      const freeformOption = enabled.find((option) => isFreeformOption(option))
      if (freeformOption) {
        syncFreeformOption(freeformOption, value)
        idx = enabled.indexOf(freeformOption)
        matchedFreeform = true
      }
    }
    el.value.selectOption(idx, false)
    if (matchedFreeform) {
      const control = getControl() ?? el.value.control
      if (control && control.value !== value) {
        control.value = value
      }
    }
    return
  }
  let matched = false
  let freeformOption: FluentOptionElement | null = null
  for (const option of getOptions()) {
    if (isFreeformOption(option)) {
      freeformOption = option
      continue
    }
    const isMatch = option.value === value
    option.selected = isMatch
    if (isMatch) {
      matched = true
    }
  }
  if (freeformOption) {
    if (!matched && props.freeform && value !== '') {
      syncFreeformOption(freeformOption, value)
      freeformOption.selected = true
      const control = getControl()
      if (control && control.value !== value) {
        control.value = value
      }
    } else {
      freeformOption.selected = false
    }
  }
}

function handleCompositionStart() {
  isComposing = true
}

function handleCompositionEnd() {
  isComposing = false
}

function handleControlKeydown(event: KeyboardEvent) {
  const composing = isComposingKeyEvent(event, isComposing)
  if (composing) {
    if (IME_BLOCKED_KEYS.has(event.key)) {
      // 仅阻止冒泡避免触发宿主 fluent-dropdown 的键盘处理，保留输入法默认上屏行为
      event.stopPropagation()
    }
    return
  }

  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    hasKeyboardNavigated = true
    return
  }

  if (event.key === 'Enter' && boundControl && boundControl.value === '' && !hasKeyboardNavigated) {
    event.preventDefault()
    event.stopPropagation()
    if (currentValue.value && !props.disabled) {
      uncontrolledValue.value = ''
      if (el.value?.listbox && el.value.control) {
        el.value.selectOption(-1, false)
      } else {
        for (const option of getOptions()) {
          option.selected = false
        }
      }
      emit('update:modelValue', '')
      emit('change', '', event)
    }
    return
  }

  if ((event.key === 'Enter' || event.key === 'Tab') && !props.disabled && el.value?.open) {
    pendingControlText = boundControl?.value ?? null
    clearFilteredSelection()
  }
}

function unbindControlListeners() {
  if (!boundControl) {
    return
  }
  boundControl.removeEventListener('compositionstart', handleCompositionStart)
  boundControl.removeEventListener('compositionend', handleCompositionEnd)
  boundControl.removeEventListener('keydown', handleControlKeydown)
  boundControl = null
  isComposing = false
}

function bindControlListeners() {
  const control = getControl()
  if (control === boundControl) {
    return
  }
  unbindControlListeners()
  if (!control) {
    return
  }
  control.addEventListener('compositionstart', handleCompositionStart)
  control.addEventListener('compositionend', handleCompositionEnd)
  control.addEventListener('keydown', handleControlKeydown)
  boundControl = control
}

function disconnectHostObserver() {
  hostObserver?.disconnect()
  hostObserver = null
}

function isHostReady() {
  return Boolean(el.value?.listbox && el.value.control && boundControl)
}

function checkHostReady() {
  if (isUnmounted || !el.value) {
    return
  }
  bindControlListeners()
  syncSelectedValue()
  if (isHostReady()) {
    disconnectHostObserver()
  }
}

onMounted(() => {
  bindControlListeners()
  syncSelectedValue()
  if (el.value && !isHostReady()) {
    if (typeof MutationObserver !== 'undefined') {
      hostObserver = new MutationObserver(checkHostReady)
      hostObserver.observe(el.value, { childList: true })
    }
    if (typeof customElements !== 'undefined' && typeof customElements.whenDefined === 'function') {
      void customElements.whenDefined('fluent-dropdown').then(() => {
        if (isUnmounted) {
          return
        }
        void nextTick(checkHostReady)
      })
    }
  }
})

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

onBeforeUnmount(() => {
  isUnmounted = true
  unregisterMutex()
  disconnectHostObserver()
  unbindControlListeners()
})

watch(currentValue, syncSelectedValue, { flush: 'post' })

/** 捕获阶段先于官方 inputHandler 执行，保证官方计算活动项时已完成过滤 */
function handleInputCapture(event: Event) {
  bindControlListeners()
  const control = getControl()
  if (!control || event.target !== control) {
    return
  }
  hasKeyboardNavigated = false
  pendingControlText = null
  applyFilter(control.value)
  emit('input', control.value, event)
}

/** 捕获阶段记录当前 Escape 按下时下拉是否处于展开态，避免底层同步收起后误判 */
function handleKeydownCapture(event: KeyboardEvent) {
  if (
    event.key === 'Escape' &&
    !props.disabled &&
    !isComposingKeyEvent(event, isComposing) &&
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
    isComposingKeyEvent(event, isComposing)
  ) {
    return
  }
  if (openedOnEscape || Boolean(el.value?.open)) {
    event.preventDefault()
    event.stopPropagation()
  }
}

/** 捕获阶段先于官方 clickHandler 执行，点击可见选项前清除被过滤隐藏项的选中态 */
function handleClickCapture(event: Event) {
  if (props.disabled || !el.value?.open) {
    return
  }
  const target = event.target
  const option = target instanceof Element ? target.closest('fluent-option') : null
  if (!option || !el.value.contains(option) || (option as FluentOptionElement).disabled) {
    return
  }
  clearFilteredSelection()
}

/** 捕获阶段先于官方 changeHandler 执行，失焦提交前记录输入文本并清除被过滤隐藏项的选中态 */
function handleChangeCapture(event: Event) {
  if (props.disabled || !el.value || event.target === el.value) {
    return
  }
  const control = getControl()
  if (!control || event.target !== control) {
    return
  }
  pendingControlText = control.value
  clearFilteredSelection()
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
  if (state !== 'closed') {
    return
  }
  unregisterMutex()
  hasKeyboardNavigated = false
  pendingControlText = null
  applyFilter('')
  if (!props.freeform) {
    syncSelectedValue()
  }
}

function handleChange(event: Event) {
  // 输入框原生 change 事件也会冒泡到这里，只处理 fluent-dropdown 自身派发的 change
  if (!el.value || event.target !== el.value) {
    return
  }
  const next = el.value.value
  const capturedText = pendingControlText
  pendingControlText = null
  const text = capturedText ?? getControl()?.value ?? ''
  applyFilter('')

  if (props.disabled || (next === null && text !== '' && !props.freeform)) {
    syncSelectedValue()
    return
  }

  const value = next ?? (props.freeform ? text : '')
  uncontrolledValue.value = value
  emit('update:modelValue', value)
  emit('change', value, event)
  syncSelectedValue()
  void nextTick(syncSelectedValue)
}

defineExpose({
  el,
  focus: () => el.value?.focus(),
  blur: () => el.value?.blur(),
})
</script>

<template>
  <!-- 显式置空 initial-display，避免 Chromium @scope 伪元素把 placeholder 叠画在已挂载的 control 输入框上 -->
  <fluent-dropdown
    ref="el"
    class="vfk-combobox"
    initial-display=""
    :type.attr="'combobox'"
    :appearance="nativeAppearance"
    :size="size"
    :placeholder.attr="placeholder"
    :disabled.attr="disabled ? '' : undefined"
    :required.attr="required ? '' : undefined"
    :name.attr="name"
    @keydown.capture="handleKeydownCapture"
    @keydown="handleKeydown"
    @input.capture="handleInputCapture"
    @click.capture="handleClickCapture"
    @change.capture="handleChangeCapture"
    @change="handleChange"
  >
    <fluent-listbox @toggle="handleToggle">
      <fluent-option v-if="freeform" :freeform.attr="''" class="vfk-combobox__freeform">
        <slot name="freeform" /><output />
      </fluent-option>
      <slot />
    </fluent-listbox>
    <span v-if="$slots.indicator" slot="indicator" class="vfk-slot-inline">
      <slot name="indicator" />
    </span>
  </fluent-dropdown>
</template>
