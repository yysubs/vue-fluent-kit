<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { isComposingKeyEvent } from '../../utils/escape-stack'
import VfkInput from '../input/VfkInput.vue'
import type { SpinButtonRejectReason, VfkSpinButtonProps } from './types'

interface VfkInputExpose {
  el: (HTMLElement & { value: string }) | null
  focus: () => void
  blur: () => void
  select: () => void
}

/** 仅匹配带整数部分的完整十进制数字，避免在键入「.5」「1.」「-」等中间态时提前派发数值 input */
const COMPLETE_NUMBER_RE = /^[+-]?\d+(?:\.\d+)?$/

/** 提交校验允许「1.」「.5」等合法十进制形式，拒绝孤立符号与非数字字符 */
const COMMIT_NUMBER_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)$/

/** Number.prototype.toFixed 允许的最大小数位数 */
const MAX_PRECISION = 100

const props = withDefaults(defineProps<VfkSpinButtonProps>(), {
  modelValue: undefined,
  min: undefined,
  max: undefined,
  step: 1,
  stepPage: undefined,
  precision: undefined,
  appearance: 'outline',
  size: 'medium',
  placeholder: undefined,
  disabled: false,
  readonly: false,
  required: false,
  invalid: false,
  keyboardStep: true,
  strict: false,
  name: undefined,
  hideControls: false,
  incrementLabel: '增加',
  decrementLabel: '减少',
})

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
  change: [value: number | null, event: Event]
  input: [value: number | null, raw: string, event: Event]
  reject: [reason: SpinButtonRejectReason, raw: string, value: number | null, event: Event]
}>()

defineSlots<{
  /** 内置标签内容 */
  default?: () => unknown
  /** 自定义前置内容 */
  start?: () => unknown
}>()

function normalizeFiniteNumber(value: number | null | undefined): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return null
  }
  return Object.is(value, -0) ? 0 : value
}

function getDecimalPlaces(value: number): number {
  if (!Number.isFinite(value)) {
    return 0
  }
  const str = String(value).toLowerCase()
  const expIndex = str.indexOf('e')
  if (expIndex !== -1) {
    const mantissa = str.slice(0, expIndex)
    const exp = Number.parseInt(str.slice(expIndex + 1), 10)
    const dotIndex = mantissa.indexOf('.')
    const mantissaDecimals = dotIndex === -1 ? 0 : mantissa.length - dotIndex - 1
    return Math.max(0, mantissaDecimals - exp)
  }
  const dotIndex = str.indexOf('.')
  return dotIndex === -1 ? 0 : str.length - dotIndex - 1
}

function roundToDecimal(value: number, decimals: number): number {
  if (!Number.isFinite(value)) {
    return value
  }
  const safeDecimals = Math.min(Math.max(0, decimals), MAX_PRECISION)
  if (safeDecimals === 0) {
    const rounded = Math.round(value)
    return Object.is(rounded, -0) ? 0 : rounded
  }
  const factor = 10 ** safeDecimals
  const rounded =
    Number.isFinite(factor) && Number.isFinite(value * factor)
      ? Math.round(value * factor) / factor
      : Number(value.toFixed(safeDecimals))
  return Object.is(rounded, -0) ? 0 : rounded
}

function parseCommittedNumber(raw: string): number | null {
  if (!COMMIT_NUMBER_RE.test(raw)) {
    return null
  }
  const parsed = Number(raw)
  return normalizeFiniteNumber(parsed)
}

const effectiveBounds = computed<{ min: number | undefined; max: number | undefined }>(() => {
  const min = typeof props.min === 'number' && Number.isFinite(props.min) ? props.min : undefined
  const max = typeof props.max === 'number' && Number.isFinite(props.max) ? props.max : undefined
  if (min !== undefined && max !== undefined && min > max) {
    return { min: undefined, max: undefined }
  }
  return { min, max }
})

const effectiveStep = computed(() => {
  if (typeof props.step === 'number' && Number.isFinite(props.step) && props.step > 0) {
    return props.step
  }
  return 1
})

const effectiveStepPage = computed(() => {
  if (typeof props.stepPage === 'number' && Number.isFinite(props.stepPage) && props.stepPage > 0) {
    return props.stepPage
  }
  return roundToDecimal(effectiveStep.value * 10, getDecimalPlaces(effectiveStep.value))
})

const effectivePrecision = computed<number | undefined>(() => {
  if (
    typeof props.precision === 'number' &&
    Number.isInteger(props.precision) &&
    props.precision >= 0 &&
    props.precision <= MAX_PRECISION
  ) {
    return props.precision
  }
  return undefined
})

function formatValue(value: number | null): string {
  if (value === null || !Number.isFinite(value)) {
    return ''
  }
  const normalized = Object.is(value, -0) ? 0 : value
  if (effectivePrecision.value !== undefined) {
    return roundToDecimal(normalized, effectivePrecision.value).toFixed(effectivePrecision.value)
  }
  return String(normalized)
}

function clampValue(value: number): number {
  const { min, max } = effectiveBounds.value
  let next = value
  if (min !== undefined && next < min) {
    next = min
  }
  if (max !== undefined && next > max) {
    next = max
  }
  return Object.is(next, -0) ? 0 : next
}

function normalizeValue(value: number, extraDecimals = 0): number {
  const rounded =
    effectivePrecision.value !== undefined
      ? roundToDecimal(value, effectivePrecision.value)
      : extraDecimals > 0
        ? roundToDecimal(value, extraDecimals)
        : value
  return clampValue(rounded)
}

function isStrictSyntaxValid(raw: string): boolean {
  const allowDecimal = effectivePrecision.value !== 0
  const allowNegative = effectiveBounds.value.min === undefined || effectiveBounds.value.min < 0
  let pattern: RegExp
  if (!allowNegative && !allowDecimal) {
    pattern = /^\d+$/
  } else if (allowNegative && !allowDecimal) {
    pattern = /^-?\d*$/
  } else if (!allowNegative && allowDecimal) {
    pattern = /^\d*(?:\.\d*)?$/
  } else {
    pattern = /^-?\d*(?:\.\d*)?$/
  }
  if (!pattern.test(raw)) {
    return false
  }
  if (allowDecimal && effectivePrecision.value !== undefined && effectivePrecision.value > 0) {
    const dotIndex = raw.indexOf('.')
    if (dotIndex !== -1 && raw.length - dotIndex - 1 > effectivePrecision.value) {
      return false
    }
  }
  return true
}

function rangeIntersectsBounds(
  low: number,
  high: number,
  lowInclusive: boolean,
  highInclusive: boolean,
): boolean {
  const { min, max } = effectiveBounds.value
  if (max !== undefined && (low > max || (!lowInclusive && low === max))) {
    return false
  }
  if (min !== undefined && (high < min || (!highInclusive && high === min))) {
    return false
  }
  return true
}

function checkStrictBounds(raw: string, parsed: number, isCommit: boolean): 'min' | 'max' | null {
  const { min, max } = effectiveBounds.value

  if (isCommit) {
    if (min !== undefined && parsed < min) {
      return 'min'
    }
    if (max !== undefined && parsed > max) {
      return 'max'
    }
    return null
  }

  if (isWithinBounds(parsed)) {
    return null
  }

  const isNegative = raw.startsWith('-')
  const dotIndex = raw.indexOf('.')
  const hasDot = dotIndex !== -1
  const precision = effectivePrecision.value
  const allowDecimal = precision !== 0
  let isReachable = false

  if (hasDot) {
    const k = raw.length - dotIndex - 1
    if (precision === undefined || k < precision) {
      const step = 10 ** -k
      if (Number.isFinite(step) && step > 0) {
        if (isNegative) {
          const low = roundToDecimal(parsed - step, k)
          isReachable = rangeIntersectsBounds(low, parsed, false, true)
        } else {
          const high = roundToDecimal(parsed + step, k)
          isReachable = rangeIntersectsBounds(parsed, high, true, false)
        }
      }
    }
  } else {
    if (allowDecimal) {
      isReachable = isNegative
        ? rangeIntersectsBounds(parsed - 1, parsed, false, true)
        : rangeIntersectsBounds(parsed, parsed + 1, true, false)
    }

    if (!isReachable && parsed !== 0) {
      if (!isNegative) {
        if (max === undefined) {
          isReachable = true
        } else if (max >= 0) {
          for (let factor = 10; parsed * factor <= max && Number.isFinite(factor); factor *= 10) {
            const low = parsed * factor
            const high = (parsed + 1) * factor
            const hit = allowDecimal
              ? rangeIntersectsBounds(low, high, true, false)
              : rangeIntersectsBounds(low, high - 1, true, true)
            if (hit) {
              isReachable = true
              break
            }
          }
        }
      } else {
        const abs = -parsed
        if (min === undefined) {
          isReachable = true
        } else if (min <= 0) {
          for (let factor = 10; -abs * factor >= min && Number.isFinite(factor); factor *= 10) {
            const high = -abs * factor
            const low = -(abs + 1) * factor
            const hit = allowDecimal
              ? rangeIntersectsBounds(low, high, false, true)
              : rangeIntersectsBounds(low + 1, high, true, true)
            if (hit) {
              isReachable = true
              break
            }
          }
        }
      }
    }
  }

  if (isReachable) {
    return null
  }
  return min !== undefined && parsed < min ? 'min' : 'max'
}

function isWithinBounds(value: number): boolean {
  const { min, max } = effectiveBounds.value
  if (min !== undefined && value < min) {
    return false
  }
  if (max !== undefined && value > max) {
    return false
  }
  return true
}

const inputRef = ref<VfkInputExpose | null>(null)
const internalValue = ref<number | null>(normalizeFiniteNumber(props.modelValue))
const displayValue = ref(formatValue(internalValue.value))
const isDirty = ref(false)
let lastAcceptedDisplay = displayValue.value
let isComposing = false

const currentValue = computed<number | null>(() => {
  if (props.modelValue !== undefined) {
    return normalizeFiniteNumber(props.modelValue)
  }
  return internalValue.value
})

const isAtMax = computed(() => {
  const { max } = effectiveBounds.value
  return max !== undefined && currentValue.value !== null && currentValue.value >= max
})

const isAtMin = computed(() => {
  const { min } = effectiveBounds.value
  return min !== undefined && currentValue.value !== null && currentValue.value <= min
})

const isIncrementDisabled = computed(() => props.disabled || props.readonly || isAtMax.value)
const isDecrementDisabled = computed(() => props.disabled || props.readonly || isAtMin.value)

const iconSize = computed(() => {
  if (props.size === 'small') {
    return 10
  }
  return 12
})

const el = computed(() => inputRef.value?.el ?? null)

function syncDomDisplay(text: string) {
  displayValue.value = text
  if (inputRef.value?.el && inputRef.value.el.value !== text) {
    inputRef.value.el.value = text
  }
  void nextTick(() => {
    if (inputRef.value?.el && inputRef.value.el.value !== displayValue.value) {
      inputRef.value.el.value = displayValue.value
    }
  })
}

watch(
  () => props.modelValue,
  (next) => {
    if (next !== undefined) {
      const normalized = normalizeFiniteNumber(next)
      internalValue.value = normalized
      isDirty.value = false
      const formatted = formatValue(normalized)
      displayValue.value = formatted
      lastAcceptedDisplay = formatted
    }
  },
)

watch(effectivePrecision, () => {
  if (!isDirty.value) {
    const formatted = formatValue(currentValue.value)
    displayValue.value = formatted
    lastAcceptedDisplay = formatted
  }
})

/** 若受控父级未更新 modelValue，则在下个 tick 把显示文本同步回当前受控值 */
function syncControlledDisplay() {
  if (props.modelValue !== undefined && !isDirty.value) {
    const formatted = formatValue(currentValue.value)
    displayValue.value = formatted
    lastAcceptedDisplay = formatted
  }
}

function commitValue(nextValue: number | null, event: Event) {
  const prev = currentValue.value
  const changed = nextValue !== prev
  internalValue.value = nextValue
  isDirty.value = false
  const formatted = formatValue(nextValue)
  displayValue.value = formatted
  lastAcceptedDisplay = formatted
  if (changed) {
    emit('update:modelValue', nextValue)
    emit('change', nextValue, event)
  }
  void nextTick(syncControlledDisplay)
}

function commitFromText(raw: string, event: Event) {
  const trimmed = raw.trim()
  if (trimmed === '') {
    commitValue(null, event)
    return
  }
  const parsed = parseCommittedNumber(trimmed)
  if (parsed === null) {
    const fallback = formatValue(currentValue.value)
    isDirty.value = false
    lastAcceptedDisplay = fallback
    if (props.strict) {
      syncDomDisplay(fallback)
      const reason: SpinButtonRejectReason = COMMIT_NUMBER_RE.test(trimmed)
        ? trimmed.startsWith('-')
          ? 'min'
          : 'max'
        : 'invalid'
      emit('reject', reason, raw, null, event)
    } else {
      displayValue.value = fallback
    }
    return
  }
  if (props.strict) {
    const reason = checkStrictBounds(trimmed, parsed, true)
    if (reason !== null) {
      const fallback = formatValue(currentValue.value)
      isDirty.value = false
      lastAcceptedDisplay = fallback
      syncDomDisplay(fallback)
      emit('reject', reason, raw, parsed, event)
      return
    }
  }
  commitValue(normalizeValue(parsed), event)
}

function commitFromDisplay(event: Event) {
  if (!isDirty.value && displayValue.value === formatValue(currentValue.value)) {
    return
  }
  commitFromText(displayValue.value, event)
}

function readBaseValueForStep(): number | null {
  const trimmed = displayValue.value.trim()
  if (trimmed === '') {
    return null
  }
  const parsed = parseCommittedNumber(trimmed)
  if (parsed !== null) {
    return parsed
  }
  return currentValue.value
}

function stepBy(delta: number, event?: Event) {
  if (props.disabled || props.readonly) {
    return
  }
  const changeEvent = event ?? new Event('change')
  const base = readBaseValueForStep()
  const { min, max } = effectiveBounds.value
  let next: number
  if (base === null) {
    if (delta > 0 && min !== undefined) {
      const decimals =
        effectivePrecision.value ?? Math.max(getDecimalPlaces(min), getDecimalPlaces(delta))
      next = normalizeValue(min, decimals)
    } else if (delta < 0 && max !== undefined) {
      const decimals =
        effectivePrecision.value ?? Math.max(getDecimalPlaces(max), getDecimalPlaces(delta))
      next = normalizeValue(max, decimals)
    } else {
      const decimals = effectivePrecision.value ?? getDecimalPlaces(delta)
      next = normalizeValue(delta, decimals)
    }
  } else {
    const decimals =
      effectivePrecision.value ?? Math.max(getDecimalPlaces(base), getDecimalPlaces(delta))
    next = normalizeValue(base + delta, decimals)
  }
  commitValue(next, changeEvent)
}

/** 按一个 step 增加当前数值 */
function stepUp(event?: Event) {
  stepBy(effectiveStep.value, event)
}

/** 按一个 step 减少当前数值 */
function stepDown(event?: Event) {
  stepBy(-effectiveStep.value, event)
}

function processStrictInput(raw: string, event: Event) {
  if (raw === '') {
    lastAcceptedDisplay = ''
    displayValue.value = ''
    isDirty.value = true
    emit('input', null, '', event)
    return
  }
  if (!isStrictSyntaxValid(raw)) {
    syncDomDisplay(lastAcceptedDisplay)
    emit('reject', 'invalid', raw, null, event)
    return
  }
  if (COMMIT_NUMBER_RE.test(raw)) {
    const parsed = normalizeFiniteNumber(Number(raw))
    if (parsed === null) {
      syncDomDisplay(lastAcceptedDisplay)
      emit('reject', raw.startsWith('-') ? 'min' : 'max', raw, null, event)
      return
    }
    const reason = checkStrictBounds(raw, parsed, false)
    if (reason !== null) {
      syncDomDisplay(lastAcceptedDisplay)
      emit('reject', reason, raw, parsed, event)
      return
    }
    lastAcceptedDisplay = raw
    displayValue.value = raw
    isDirty.value = true
    if (COMPLETE_NUMBER_RE.test(raw) && isWithinBounds(parsed)) {
      emit('input', parsed, raw, event)
    }
    return
  }
  lastAcceptedDisplay = raw
  displayValue.value = raw
  isDirty.value = true
}

function handleCompositionStart() {
  isComposing = true
}

function handleCompositionEnd(event: Event) {
  isComposing = false
  if (props.strict && !props.disabled && !props.readonly) {
    const raw = inputRef.value?.el?.value ?? displayValue.value
    processStrictInput(raw, event)
  }
}

function handleInput(raw: string, event: Event) {
  if (props.disabled || props.readonly) {
    return
  }
  if (props.strict) {
    if (isComposing || (event as InputEvent).isComposing) {
      displayValue.value = raw
      isDirty.value = true
      return
    }
    processStrictInput(raw, event)
    return
  }
  displayValue.value = raw
  isDirty.value = true
  const trimmed = raw.trim()
  if (trimmed === '') {
    emit('input', null, raw, event)
    return
  }
  if (!COMPLETE_NUMBER_RE.test(trimmed)) {
    return
  }
  const parsed = normalizeFiniteNumber(Number(trimmed))
  if (parsed !== null) {
    emit('input', parsed, raw, event)
  }
}

function handleChange(raw: string, event: Event) {
  if (props.disabled || props.readonly) {
    return
  }
  commitFromText(raw, event)
}

function handleFocusOut(event: FocusEvent) {
  const host = inputRef.value?.el
  const nextTarget = event.relatedTarget as Node | null
  if (host && nextTarget && host.contains(nextTarget)) {
    return
  }
  if (props.disabled || props.readonly) {
    return
  }
  commitFromDisplay(event)
}

function handleKeydown(event: KeyboardEvent) {
  if (props.disabled || props.readonly) {
    return
  }
  if (props.keyboardStep) {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      stepUp(event)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      stepDown(event)
      return
    }
    if (event.key === 'PageUp') {
      event.preventDefault()
      stepBy(effectiveStepPage.value, event)
      return
    }
    if (event.key === 'PageDown') {
      event.preventDefault()
      stepBy(-effectiveStepPage.value, event)
      return
    }
    if (event.key === 'Home' && effectiveBounds.value.min !== undefined) {
      event.preventDefault()
      commitValue(normalizeValue(effectiveBounds.value.min), event)
      return
    }
    if (event.key === 'End' && effectiveBounds.value.max !== undefined) {
      event.preventDefault()
      commitValue(normalizeValue(effectiveBounds.value.max), event)
      return
    }
  }
  if (event.key === 'Enter' && !isComposingKeyEvent(event, isComposing)) {
    commitFromDisplay(event)
  }
}

defineExpose({
  el,
  inputRef,
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
  select: () => inputRef.value?.select(),
  stepUp: () => stepUp(),
  stepDown: () => stepDown(),
})
</script>

<template>
  <VfkInput
    ref="inputRef"
    class="vfk-spin-button"
    :class="`vfk-spin-button--${size}`"
    :model-value="displayValue"
    :appearance="appearance"
    :size="size"
    type="text"
    inputmode="decimal"
    role="spinbutton"
    :aria-valuemin="effectiveBounds.min"
    :aria-valuemax="effectiveBounds.max"
    :aria-valuenow="currentValue ?? undefined"
    :aria-disabled="disabled ? 'true' : undefined"
    :aria-readonly="readonly ? 'true' : undefined"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :invalid="invalid"
    :name="name"
    @input="handleInput"
    @change="handleChange"
    @compositionstart="handleCompositionStart"
    @compositionend="handleCompositionEnd"
    @focusout="handleFocusOut"
    @blur="handleFocusOut"
    @keydown="handleKeydown"
  >
    <template v-if="$slots.default" #default>
      <slot />
    </template>

    <template v-if="$slots.start" #start>
      <slot name="start" />
    </template>

    <template v-if="!hideControls" #end>
      <span class="vfk-spin-button__controls">
        <button
          type="button"
          class="vfk-spin-button__btn vfk-spin-button__btn--up"
          tabindex="-1"
          :disabled="isIncrementDisabled"
          :aria-label="incrementLabel"
          @mousedown.prevent
          @click="stepUp($event)"
        >
          <svg
            aria-hidden="true"
            :width="iconSize"
            :height="iconSize"
            viewBox="0 0 12 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M2.5 7.5 6 4l3.5 3.5"
              stroke="currentColor"
              stroke-width="1.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
        <button
          type="button"
          class="vfk-spin-button__btn vfk-spin-button__btn--down"
          tabindex="-1"
          :disabled="isDecrementDisabled"
          :aria-label="decrementLabel"
          @mousedown.prevent
          @click="stepDown($event)"
        >
          <svg
            aria-hidden="true"
            :width="iconSize"
            :height="iconSize"
            viewBox="0 0 12 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M2.5 4.5 6 8l3.5-3.5"
              stroke="currentColor"
              stroke-width="1.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </span>
    </template>
  </VfkInput>
</template>
