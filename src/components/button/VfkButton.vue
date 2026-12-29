<script setup lang="ts">
import '@fluentui/web-components/button.js'
import { computed, ref, useAttrs, useSlots } from 'vue'
import type { VfkButtonProps } from './types'

const props = withDefaults(defineProps<VfkButtonProps>(), {
  appearance: 'secondary',
  tone: 'neutral',
  shape: 'rounded',
  size: 'medium',
  type: 'button',
  disabled: false,
  disabledFocusable: false,
  loading: false,
  loadingLabel: '加载中',
  iconOnly: undefined,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

defineSlots<{
  /** 按钮正文内容 */
  default?: () => unknown
  /** 前置图标或装饰内容 */
  start?: () => unknown
  /** 后置图标或装饰内容 */
  end?: () => unknown
}>()

const attrs = useAttrs()
const slots = useSlots()
const el = ref<HTMLElement | null>(null)

/** 官方 fluent-button 默认即为 secondary，未传 appearance 属性时呈现次级按钮样式 */
const nativeAppearance = computed(() =>
  props.appearance === 'secondary' ? undefined : props.appearance,
)

const isIconOnly = computed(() => {
  if (props.iconOnly !== undefined) return props.iconOnly
  return !slots.default && (Boolean(slots.start) || Boolean(slots.end) || props.loading)
})

const nativeType = computed(() => (props.loading ? 'button' : props.type))

const resolvedAriaLabel = computed(() => {
  if (attrs['aria-label'] !== undefined) {
    return attrs['aria-label'] as string
  }
  if (props.loading && isIconOnly.value && !attrs['aria-labelledby']) {
    return props.loadingLabel
  }
  return undefined
})

function handleClick(event: MouseEvent) {
  if (props.disabled || props.disabledFocusable || props.loading) {
    event.preventDefault()
    event.stopImmediatePropagation()
    return
  }
  emit('click', event)
}

defineExpose({
  el,
  focus: () => el.value?.focus(),
  blur: () => el.value?.blur(),
})
</script>

<template>
  <fluent-button
    ref="el"
    class="vfk-button"
    :class="[
      tone !== 'neutral' && `vfk-button--${tone}`,
      { 'vfk-button--loading': loading },
    ]"
    :appearance="nativeAppearance"
    :shape="shape"
    :size="size"
    :data-vfk-tone="tone !== 'neutral' ? tone : undefined"
    :data-vfk-loading="loading ? '' : undefined"
    :type.attr="nativeType"
    :disabled.attr="disabled ? '' : undefined"
    :disabled-focusable.attr="disabledFocusable ? '' : undefined"
    :aria-busy="loading ? 'true' : undefined"
    :aria-disabled="loading && !disabled && !disabledFocusable ? 'true' : undefined"
    :aria-label="resolvedAriaLabel"
    :icon-only.attr="isIconOnly ? '' : undefined"
    @click="handleClick"
  >
    <span
      v-if="loading"
      slot="start"
      class="vfk-slot-inline vfk-button__spinner"
      aria-hidden="true"
    >
      <span class="vfk-button__spinner-ring" />
    </span>
    <span v-else-if="$slots.start" slot="start" class="vfk-slot-inline"><slot name="start" /></span>
    <slot />
    <span v-if="$slots.end && !(loading && isIconOnly)" slot="end" class="vfk-slot-inline"><slot name="end" /></span>
  </fluent-button>
</template>
