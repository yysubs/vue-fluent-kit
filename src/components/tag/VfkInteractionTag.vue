<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { TAG_GROUP_CONTEXT_KEY } from './context'
import TagDismissButton from './TagDismissButton.vue'
import type { VfkInteractionTagProps } from './types'

const props = withDefaults(defineProps<VfkInteractionTagProps>(), {
  value: undefined,
  appearance: undefined,
  size: undefined,
  shape: undefined,
  selected: undefined,
  selectedStyle: undefined,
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
  /** 主按钮内右侧计数或附加信息 */
  aside?: () => unknown
}>()

const group = inject(TAG_GROUP_CONTEXT_KEY, null)
const el = ref<HTMLSpanElement | null>(null)
const button = ref<HTMLButtonElement | null>(null)
const uncontrolledSelected = ref(false)

const resolvedAppearance = computed(() => props.appearance ?? group?.appearance.value ?? 'filled')
const resolvedSize = computed(() => props.size ?? group?.size.value ?? 'medium')
const resolvedShape = computed(() => props.shape ?? group?.shape.value ?? 'rounded')
const resolvedSelectedStyle = computed(
  () => props.selectedStyle ?? group?.selectedStyle.value ?? 'filled',
)
const isDisabled = computed(() => Boolean(props.disabled || group?.disabled.value))
const inGroup = computed(() => Boolean(group && props.value !== undefined))
const isRadio = computed(() => inGroup.value && !group!.multiple.value)

/** 位于标签组内且提供 value 时由组接管选中状态；否则沿用受控或内部状态 */
const currentSelected = computed(() => {
  if (inGroup.value) {
    return group!.isSelected(props.value!)
  }
  return props.selected ?? uncontrolledSelected.value
})

const buttonRole = computed(() => (isRadio.value ? 'radio' : undefined))
const buttonTabIndex = computed(() => {
  if (!isRadio.value || isDisabled.value) {
    return undefined
  }
  return group!.tabStopValue.value === props.value ? 0 : -1
})

function handleSelect(event: MouseEvent) {
  if (isDisabled.value) {
    return
  }
  if (inGroup.value) {
    group!.toggleValue(props.value!, event)
    return
  }
  const next = !currentSelected.value
  if (props.selected === undefined) {
    uncontrolledSelected.value = next
  }
  emit('update:selected', next)
  emit('select', next, event)
}

function handleDismiss(event: MouseEvent) {
  if (isDisabled.value) {
    return
  }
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
      `vfk-tag--${resolvedAppearance}`,
      `vfk-tag--${resolvedSize}`,
      `vfk-tag--${resolvedShape}`,
      {
        'vfk-tag--selected': currentSelected,
        'vfk-tag--selected-tint-outline': currentSelected && resolvedSelectedStyle === 'tint-outline',
        'vfk-tag--dismissible': dismissible,
        'vfk-tag--disabled': isDisabled,
      },
    ]"
  >
    <button
      ref="button"
      type="button"
      class="vfk-interaction-tag__button"
      :role="buttonRole"
      :tabindex="buttonTabIndex"
      :data-value="value"
      :aria-pressed="isRadio ? undefined : currentSelected ? 'true' : 'false'"
      :aria-checked="isRadio ? (currentSelected ? 'true' : 'false') : undefined"
      :disabled="isDisabled"
      @click="handleSelect"
    >
      <span class="vfk-tag__content"><slot /></span>
      <span v-if="$slots.aside" class="vfk-tag__aside"><slot name="aside" /></span>
    </button>
    <TagDismissButton
      v-if="dismissible"
      :label="dismissLabel"
      :disabled="isDisabled"
      @dismiss="handleDismiss"
    />
  </span>
</template>
