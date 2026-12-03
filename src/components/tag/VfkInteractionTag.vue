<script setup lang="ts">
import { computed, ref } from 'vue'
import TagDismissButton from './TagDismissButton.vue'
import type { VfkInteractionTagProps } from './types'

const props = withDefaults(defineProps<VfkInteractionTagProps>(), {
  appearance: 'filled',
  size: 'medium',
  shape: 'rounded',
  selected: undefined,
  dismissible: false,
  dismissLabel: '关闭',
  disabled: false,
})

const emit = defineEmits<{
  'update:selected': [selected: boolean]
  select: [selected: boolean, event: MouseEvent]
  dismiss: [event: MouseEvent]
}>()

defineSlots<{
  /** 标签文字 */
  default?: () => unknown
}>()

const el = ref<HTMLSpanElement | null>(null)
const button = ref<HTMLButtonElement | null>(null)
const uncontrolledSelected = ref(false)

/** 父级传入 selected 时以其为准，否则使用内部点击切换结果 */
const currentSelected = computed(() => props.selected ?? uncontrolledSelected.value)

function handleSelect(event: MouseEvent) {
  if (props.disabled) return
  const next = !currentSelected.value
  uncontrolledSelected.value = next
  emit('update:selected', next)
  emit('select', next, event)
}

function handleDismiss(event: MouseEvent) {
  if (props.disabled) return
  emit('dismiss', event)
}

defineExpose({
  el,
  focus: () => button.value?.focus(),
})
</script>

<template>
  <span
    ref="el"
    class="vfk-tag vfk-interaction-tag"
    :class="[
      `vfk-tag--${appearance}`,
      `vfk-tag--${size}`,
      `vfk-tag--${shape}`,
      {
        'vfk-tag--selected': currentSelected,
        'vfk-tag--dismissible': dismissible,
        'vfk-tag--disabled': disabled,
      },
    ]"
    :aria-disabled="disabled ? 'true' : undefined"
  >
    <button
      ref="button"
      type="button"
      class="vfk-interaction-tag__button"
      :aria-pressed="currentSelected ? 'true' : 'false'"
      :disabled="disabled"
      @click="handleSelect"
    >
      <span class="vfk-tag__content"><slot /></span>
    </button>
    <TagDismissButton
      v-if="dismissible"
      :label="dismissLabel"
      :disabled="disabled"
      @dismiss="handleDismiss"
    />
  </span>
</template>
