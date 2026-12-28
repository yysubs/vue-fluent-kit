<script setup lang="ts">
import '@fluentui/web-components/text-input.js'
import { computed, nextTick, onMounted, ref, useAttrs, watch } from 'vue'
import type { VfkInputProps } from './types'

interface FluentTextInputElement extends HTMLElement {
  value: string
  focus: () => void
  blur: () => void
  select?: () => void
}

const props = withDefaults(defineProps<VfkInputProps>(), {
  modelValue: undefined,
  appearance: 'outline',
  size: 'medium',
  type: 'text',
  placeholder: undefined,
  disabled: false,
  readonly: false,
  required: false,
  name: undefined,
  autocomplete: undefined,
  maxlength: undefined,
  minlength: undefined,
  invalid: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  input: [value: string, event: Event]
  change: [value: string, event: Event]
}>()

defineSlots<{
  /** 内置标签内容 */
  default?: () => unknown
  /** 输入框前缀内容 */
  start?: () => unknown
  /** 输入框后缀内容 */
  end?: () => unknown
}>()

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
const el = ref<FluentTextInputElement | null>(null)
const ariaInvalid = computed(() => (props.invalid ? 'true' : (attrs['aria-invalid'] as string | undefined)))
const forwardedAttrs = computed(() => {
  const { 'aria-invalid': _ariaInvalid, ...rest } = attrs
  return rest
})

/** 受控模式下将底层元素 value 同步回 modelValue，防止父级未更新时界面偏离受控状态 */
function syncControlledValue() {
  if (props.modelValue !== undefined && el.value && el.value.value !== props.modelValue) {
    el.value.value = props.modelValue
  }
}

onMounted(syncControlledValue)
watch(() => props.modelValue, syncControlledValue)

function readTargetValue(event: Event): string {
  const target = event.target as (HTMLElement & { value?: string }) | null
  return target?.value ?? el.value?.value ?? ''
}

function handleInput(event: Event) {
  if (props.disabled) {
    syncControlledValue()
    return
  }
  const value = readTargetValue(event)
  emit('update:modelValue', value)
  emit('input', value, event)
  void nextTick(syncControlledValue)
}

function handleChange(event: Event) {
  if (props.disabled) {
    syncControlledValue()
    return
  }
  const value = readTargetValue(event)
  emit('change', value, event)
  void nextTick(syncControlledValue)
}

defineExpose({
  el,
  focus: () => el.value?.focus(),
  blur: () => el.value?.blur(),
  select: () => el.value?.select?.(),
})
</script>

<template>
  <fluent-text-input
    v-bind="forwardedAttrs"
    ref="el"
    :value.prop="modelValue"
    :appearance="appearance"
    :control-size="size"
    :type.attr="type"
    :placeholder.attr="placeholder"
    :disabled.attr="disabled ? '' : undefined"
    :readonly.attr="readonly ? '' : undefined"
    :required.attr="required ? '' : undefined"
    :name.attr="name"
    :autocomplete.attr="autocomplete"
    :maxlength.attr="maxlength"
    :minlength.attr="minlength"
    :aria-invalid="ariaInvalid"
    @input="handleInput"
    @change="handleChange"
  >
    <template v-if="$slots.default"><slot /></template>
    <span v-if="$slots.start" slot="start" class="vfk-slot-inline"><slot name="start" /></span>
    <span v-if="$slots.end" slot="end" class="vfk-slot-inline"><slot name="end" /></span>
  </fluent-text-input>
</template>
