<script setup lang="ts">
import { computed, ref } from 'vue'
import type { VfkCardProps } from './types'

const props = withDefaults(defineProps<VfkCardProps>(), {
  appearance: 'filled',
  size: 'medium',
  selected: false,
  selectionIndicator: false,
  disabled: false,
  interactive: false,
})

defineSlots<{
  /** 卡片内容（VfkCardHeader / VfkCardPreview / VfkCardFooter 或自定义内容） */
  default?: () => unknown
}>()

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const el = ref<HTMLDivElement | null>(null)

/** 禁用或非交互卡片不进入 Tab 顺序 */
const tabIndex = computed(() => (props.interactive && !props.disabled ? 0 : undefined))

/** 将 selectionIndicator 归一化为方向修饰名，false 时返回 null */
const indicatorSide = computed(() =>
  props.selectionIndicator === true
    ? 'left'
    : typeof props.selectionIndicator === 'string'
      ? props.selectionIndicator
      : null,
)

/** 禁用卡片拦截根节点点击，避免 @click 通过属性透传继续触发业务回调 */
function handleClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  emit('click', event)
}

/**
 * Enter / Space 等效点击；只处理根节点自身获得的焦点，
 * 内部按钮等可聚焦元素的键盘事件继续由各自处理，不重复触发整卡点击
 */
function handleKeydown(event: KeyboardEvent) {
  if (!props.interactive || props.disabled) return
  if (event.target !== el.value) return
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  if (event.repeat) return
  el.value?.click()
}

defineExpose({ el })
</script>

<template>
  <div
    ref="el"
    class="vfk-card"
    :class="[
      `vfk-card--${appearance}`,
      `vfk-card--${size}`,
      indicatorSide ? ['vfk-selection-indicator', `vfk-selection-indicator--${indicatorSide}`] : undefined,
      {
        'vfk-card--selected': selected,
        'vfk-card--disabled': disabled,
        'vfk-card--interactive': interactive,
      },
    ]"
    :data-selected="selected ? 'true' : undefined"
    :role="interactive ? 'button' : undefined"
    :tabindex="tabIndex"
    :aria-disabled="interactive && disabled ? 'true' : undefined"
    @click="handleClick"
    @keydown="handleKeydown"
  >
    <slot />
  </div>
</template>
