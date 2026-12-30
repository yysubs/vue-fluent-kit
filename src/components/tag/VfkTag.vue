<script setup lang="ts">
import { ref } from 'vue'
import TagDismissButton from './TagDismissButton.vue'
import type { VfkTagProps } from './types'

const props = withDefaults(defineProps<VfkTagProps>(), {
  appearance: 'filled',
  size: 'medium',
  shape: 'rounded',
  selected: false,
  selectedStyle: 'filled',
  dismissible: false,
  dismissLabel: '关闭',
  disabled: false,
})

const emit = defineEmits<{
  dismiss: [event: MouseEvent]
}>()

defineSlots<{
  /** 标签文字 */
  default?: () => unknown
  /** 右侧计数或附加信息 */
  aside?: () => unknown
}>()

const el = ref<HTMLSpanElement | null>(null)

function handleDismiss(event: MouseEvent) {
  if (props.disabled) {
    return
  }
  emit('dismiss', event)
}

defineExpose({ el })
</script>

<template>
  <span
    ref="el"
    class="vfk-tag"
    :class="[
      `vfk-tag--${appearance}`,
      `vfk-tag--${size}`,
      `vfk-tag--${shape}`,
      {
        'vfk-tag--selected': selected,
        'vfk-tag--selected-tint-outline': selected && selectedStyle === 'tint-outline',
        'vfk-tag--dismissible': dismissible,
        'vfk-tag--disabled': disabled,
      },
    ]"
  >
    <span class="vfk-tag__content"><slot /></span>
    <span v-if="$slots.aside" class="vfk-tag__aside"><slot name="aside" /></span>
    <TagDismissButton
      v-if="dismissible"
      :label="dismissLabel"
      :disabled="disabled"
      @dismiss="handleDismiss"
    />
  </span>
</template>
