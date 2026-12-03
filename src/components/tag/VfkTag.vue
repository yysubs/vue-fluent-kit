<script setup lang="ts">
import { ref } from 'vue'
import TagDismissButton from './TagDismissButton.vue'
import type { VfkTagProps } from './types'

const props = withDefaults(defineProps<VfkTagProps>(), {
  appearance: 'filled',
  size: 'medium',
  shape: 'rounded',
  selected: false,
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
}>()

const el = ref<HTMLSpanElement | null>(null)

function handleDismiss(event: MouseEvent) {
  if (props.disabled) return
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
        'vfk-tag--dismissible': dismissible,
        'vfk-tag--disabled': disabled,
      },
    ]"
    :aria-disabled="disabled ? 'true' : undefined"
  >
    <span class="vfk-tag__content"><slot /></span>
    <TagDismissButton
      v-if="dismissible"
      :label="dismissLabel"
      :disabled="disabled"
      @dismiss="handleDismiss"
    />
  </span>
</template>
