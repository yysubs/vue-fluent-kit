<script setup lang="ts">
import '@fluentui/web-components/compound-button.js'
import { computed, ref, useSlots } from 'vue'
import type { VfkCompoundButtonProps } from './types'

interface FluentCompoundButtonElement extends HTMLElement {
  focus: () => void
  blur: () => void
}

const props = withDefaults(defineProps<VfkCompoundButtonProps>(), {
  appearance: 'secondary',
  shape: 'rounded',
  size: 'medium',
  type: 'button',
  disabled: false,
  disabledFocusable: false,
  iconOnly: undefined,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

defineSlots<{
  /** 主文案 */
  default?: () => unknown
  /** 主文案下方的说明文字 */
  description?: () => unknown
  /** 前置图标或装饰内容 */
  start?: () => unknown
  /** 后置图标或装饰内容 */
  end?: () => unknown
}>()

const slots = useSlots()
const el = ref<FluentCompoundButtonElement | null>(null)

/** 官方 fluent-compound-button 默认即为 secondary，未传 appearance 属性时呈现次级按钮样式 */
const nativeAppearance = computed(() =>
  props.appearance === 'secondary' ? undefined : props.appearance,
)

const isIconOnly = computed(() => {
  if (props.iconOnly !== undefined) return props.iconOnly
  return !slots.default && !slots.description && (Boolean(slots.start) || Boolean(slots.end))
})

function handleClick(event: MouseEvent) {
  if (props.disabled || props.disabledFocusable) {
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
  <fluent-compound-button
    ref="el"
    :appearance="nativeAppearance"
    :shape="shape"
    :size="size"
    :type.attr="type"
    :disabled.attr="disabled ? '' : undefined"
    :disabled-focusable.attr="disabledFocusable ? '' : undefined"
    :icon-only.attr="isIconOnly ? '' : undefined"
    @click="handleClick"
  >
    <span v-if="$slots.start" slot="start" class="vfk-slot-inline"><slot name="start" /></span>
    <slot />
    <span v-if="$slots.description" slot="description" class="vfk-slot-inline">
      <slot name="description" />
    </span>
    <span v-if="$slots.end" slot="end" class="vfk-slot-inline"><slot name="end" /></span>
  </fluent-compound-button>
</template>
