<script setup lang="ts">
import '@fluentui/web-components/radio-group.js'
import { computed, nextTick, onMounted, provide, ref, watch } from 'vue'
import { RADIO_GROUP_CONTEXT_KEY } from './context'
import type { RadioGroupOrientation, VfkRadioGroupProps } from './types'

interface FluentRadioElement extends HTMLElement {
  value: string
  checked: boolean
  disabled?: boolean
}

interface FluentRadioGroupElement extends HTMLElement {
  value: string | null
  focus: () => void
  blur: () => void
}

const props = withDefaults(defineProps<VfkRadioGroupProps>(), {
  modelValue: undefined,
  appearance: 'default',
  orientation: undefined,
  disabled: false,
  required: false,
  name: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string, event: Event]
}>()

defineSlots<{
  /** 单选项列表（放置 VfkRadio） */
  default?: () => unknown
}>()

const el = ref<FluentRadioGroupElement | null>(null)
const uncontrolledValue = ref<string | undefined>(undefined)

/** 父级传入 modelValue 时以其为准，否则记录内部选中值，保证分段外观在非受控用法下也有选中态 */
const currentValue = computed(() => props.modelValue ?? uncontrolledValue.value)

/** 未显式指定方向时，分段外观按水平排列，默认外观保持垂直排列 */
const resolvedOrientation = computed<RadioGroupOrientation>(
  () => props.orientation ?? (props.appearance === 'segmented' ? 'horizontal' : 'vertical'),
)

provide(RADIO_GROUP_CONTEXT_KEY, {
  modelValue: currentValue,
  appearance: computed(() => props.appearance),
  disabled: computed(() => props.disabled),
  name: computed(() => props.name),
})

/** 将底层各 fluent-radio 的 checked 状态与当前选中值保持一致 */
function syncCheckedValue() {
  if (currentValue.value === undefined || !el.value) return
  const radios = Array.from(el.value.querySelectorAll('fluent-radio')) as FluentRadioElement[]
  for (const radio of radios) {
    radio.checked = radio.value === currentValue.value
  }
}

onMounted(syncCheckedValue)
watch(currentValue, syncCheckedValue, { flush: 'post' })

function handleChange(event: Event) {
  if (props.disabled) {
    syncCheckedValue()
    return
  }
  const target = event.target as (HTMLElement & { value?: string }) | null
  const next = target?.value ?? el.value?.value ?? ''
  if (props.modelValue === undefined) uncontrolledValue.value = next
  emit('update:modelValue', next)
  emit('change', next, event)
  void nextTick(syncCheckedValue)
}

defineExpose({
  el,
  focus: () => el.value?.focus(),
  blur: () => el.value?.blur(),
})
</script>

<template>
  <fluent-radio-group
    ref="el"
    class="vfk-radio-group"
    :class="{ 'vfk-radio-group--segmented': appearance === 'segmented' }"
    :orientation.attr="resolvedOrientation"
    :disabled.attr="disabled ? '' : undefined"
    :required.attr="required ? '' : undefined"
    :name.attr="name"
    :value.attr="modelValue"
    @change="handleChange"
  >
    <slot />
  </fluent-radio-group>
</template>
