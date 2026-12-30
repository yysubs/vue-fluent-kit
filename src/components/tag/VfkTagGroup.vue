<script setup lang="ts" generic="TMultiple extends boolean = false">
import { computed, nextTick, onMounted, onUpdated, provide, ref, watch } from 'vue'
import { TAG_GROUP_CONTEXT_KEY } from './context'
import type { TagGroupModelValue, VfkTagGroupProps } from './types'

const ENABLED_TAG_BUTTON_SELECTOR = '.vfk-interaction-tag__button:not(:disabled)'

const props = withDefaults(defineProps<VfkTagGroupProps<TMultiple>>(), {
  modelValue: undefined,
  allowDeselect: false,
  variant: 'chips',
  appearance: undefined,
  selectedStyle: 'filled',
  size: 'medium',
  shape: 'rounded',
  disabled: false,
  ariaLabel: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: TagGroupModelValue<TMultiple>]
  change: [value: TagGroupModelValue<TMultiple>, event: Event]
}>()

defineSlots<{
  /** 一组带 value 属性的 VfkInteractionTag */
  default?: () => unknown
}>()

const el = ref<HTMLDivElement | null>(null)
const uncontrolledSingle = ref('')
const uncontrolledMultiple = ref<string[]>([])
const tabStopValue = ref<string | undefined>(undefined)

// Vue 对泛型布尔 prop 生成 type: null，模板写 multiple 时传入空字符串 ''
const isMultiple = computed(() => {
  const raw: unknown = props.multiple
  return raw === true || raw === '' || raw === 'multiple'
})

const currentSingle = computed(() =>
  typeof props.modelValue === 'string' ? props.modelValue : uncontrolledSingle.value,
)

const currentMultiple = computed(() =>
  Array.isArray(props.modelValue) ? props.modelValue : uncontrolledMultiple.value,
)

function getEnabledButtons(): HTMLButtonElement[] {
  if (!el.value) {
    return []
  }
  return Array.from(el.value.querySelectorAll<HTMLButtonElement>(ENABLED_TAG_BUTTON_SELECTOR))
}

/** 维护单选模式 roving tabindex：优先当前选中项，其次保留上次焦点项，否则取首项 */
function updateTabStop() {
  if (isMultiple.value || props.disabled) {
    return
  }
  const values = getEnabledButtons()
    .map((button) => button.dataset.value)
    .filter((value): value is string => value !== undefined)
  if (currentSingle.value && values.includes(currentSingle.value)) {
    tabStopValue.value = currentSingle.value
  } else if (tabStopValue.value === undefined || !values.includes(tabStopValue.value)) {
    tabStopValue.value = values[0]
  }
}

onMounted(updateTabStop)
onUpdated(updateTabStop)
watch([currentSingle, isMultiple, () => props.disabled], () => {
  void nextTick(updateTabStop)
})

function isSelected(value: string): boolean {
  if (isMultiple.value) {
    return currentMultiple.value.includes(value)
  }
  return currentSingle.value === value
}

function toggleValue(value: string, event: Event) {
  if (props.disabled) {
    return
  }
  if (isMultiple.value) {
    const exists = currentMultiple.value.includes(value)
    const next = exists
      ? currentMultiple.value.filter((item) => item !== value)
      : [...currentMultiple.value, value]
    if (props.modelValue === undefined) {
      uncontrolledMultiple.value = next
    }
    emit('update:modelValue', next as TagGroupModelValue<TMultiple>)
    emit('change', next as TagGroupModelValue<TMultiple>, event)
    return
  }

  tabStopValue.value = value
  let next: string
  if (value === currentSingle.value) {
    if (!props.allowDeselect) {
      return
    }
    next = ''
  } else {
    next = value
  }
  if (props.modelValue === undefined) {
    uncontrolledSingle.value = next
  }
  emit('update:modelValue', next as TagGroupModelValue<TMultiple>)
  emit('change', next as TagGroupModelValue<TMultiple>, event)
}

/** 单选模式支持方向键与 Home/End 在可用项间移动焦点 */
function handleKeydown(event: KeyboardEvent) {
  if (isMultiple.value || props.disabled || !el.value) {
    return
  }
  const current = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>(
    '.vfk-interaction-tag__button',
  )
  if (!current) {
    return
  }
  const enabled = getEnabledButtons()
  if (enabled.length === 0) {
    return
  }

  const index = enabled.indexOf(current)
  if (index === -1) {
    return
  }
  const rtl = getComputedStyle(el.value).direction === 'rtl'
  let next: number

  switch (event.key) {
    case 'ArrowRight':
      next = index + (rtl ? -1 : 1)
      break
    case 'ArrowLeft':
      next = index + (rtl ? 1 : -1)
      break
    case 'ArrowDown':
      next = index + 1
      break
    case 'ArrowUp':
      next = index - 1
      break
    case 'Home':
      next = 0
      break
    case 'End':
      next = enabled.length - 1
      break
    default:
      return
  }

  event.preventDefault()
  const target = enabled[(next + enabled.length) % enabled.length]
  tabStopValue.value = target.dataset.value
  target.focus()
}

provide(TAG_GROUP_CONTEXT_KEY, {
  multiple: isMultiple,
  variant: computed(() => props.variant),
  appearance: computed(() => props.appearance),
  selectedStyle: computed(() => props.selectedStyle),
  size: computed(() => props.size),
  shape: computed(() => props.shape),
  disabled: computed(() => props.disabled),
  tabStopValue,
  isSelected,
  toggleValue,
})

defineExpose({
  el,
  focus: () => {
    const enabled = getEnabledButtons()
    const target =
      enabled.find((button) => button.dataset.value === tabStopValue.value) ?? enabled[0]
    target?.focus()
  },
})
</script>

<template>
  <div
    ref="el"
    :role="isMultiple ? 'group' : 'radiogroup'"
    class="vfk-tag-group"
    :class="[
      `vfk-tag-group--${variant}`,
      `vfk-tag-group--${shape}`,
      { 'vfk-tag-group--disabled': disabled },
    ]"
    :aria-label="ariaLabel"
    :aria-disabled="disabled ? 'true' : undefined"
    @keydown="handleKeydown"
  >
    <slot />
  </div>
</template>
