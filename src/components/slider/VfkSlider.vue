<script setup lang="ts">
import '@fluentui/web-components/slider.js'
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import type { VfkSliderProps } from './types'

interface FluentSliderElement extends HTMLElement {
  value: string
  valueAsNumber: number
  focus: () => void
  blur: () => void
}

const props = withDefaults(defineProps<VfkSliderProps>(), {
  modelValue: undefined,
  min: 0,
  max: 100,
  step: undefined,
  size: 'medium',
  orientation: 'horizontal',
  disabled: false,
  valueTextFormatter: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
  change: [value: number, event: Event]
}>()

defineSlots<{
  /** 替换默认的圆形滑块 */
  thumb?: () => unknown
}>()

const el = ref<FluentSliderElement | null>(null)

/** 写入底层元素的数值；未传 modelValue 时不写入，交给官方取默认值 */
const sliderValue = computed(() => {
  if (props.modelValue === undefined || Number.isNaN(props.modelValue)) return undefined
  return String(Math.min(props.max, Math.max(props.min, props.modelValue)))
})

/**
 * 官方 valueTextFormatter 接收字符串数值，这里转为 number 后交给调用方。
 * 官方在改值时直接调用该函数且没有类型守卫，未传时必须回退为空函数，不能写入 undefined
 */
const ariaValueTextFormatter = computed(
  () => (raw: string) => (props.valueTextFormatter ? props.valueTextFormatter(Number(raw)) : ''),
)

/** 回写底层元素期间不向上派发 change */
let syncing = false
/** 官方元素在连接后的下一帧写入默认值并派发 change，等这一帧过去后再接收事件 */
let ready = false
let readyFrame = 0

onMounted(() => {
  readyFrame = requestAnimationFrame(() => {
    ready = true
  })
})

onBeforeUnmount(() => {
  cancelAnimationFrame(readyFrame)
})

/** 父级未接收新数值时，把底层元素恢复为 modelValue */
function syncValue() {
  if (!el.value || props.modelValue === undefined) return
  const next = sliderValue.value
  if (next === undefined || el.value.value === next) return
  syncing = true
  try {
    el.value.value = next
  } finally {
    syncing = false
  }
}

function handleChange(event: Event) {
  if (syncing || !ready) return
  const next = el.value?.valueAsNumber
  if (next === undefined || Number.isNaN(next) || next === props.modelValue) return
  if (props.disabled) {
    syncValue()
    return
  }
  emit('update:modelValue', next)
  emit('change', next, event)
  void nextTick(syncValue)
}

defineExpose({
  el,
  focus: () => el.value?.focus(),
  blur: () => el.value?.blur(),
})
</script>

<template>
  <fluent-slider
    ref="el"
    :value.prop="sliderValue"
    :min.attr="min"
    :max.attr="max"
    :step.attr="step"
    :size.attr="size"
    :orientation.attr="orientation"
    :disabled.attr="disabled ? '' : undefined"
    :valueTextFormatter.prop="ariaValueTextFormatter"
    @change="handleChange"
  >
    <span v-if="$slots.thumb" slot="thumb" class="vfk-slot-inline">
      <slot name="thumb" />
    </span>
  </fluent-slider>
</template>
