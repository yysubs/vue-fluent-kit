<script setup lang="ts">
import { computed, ref } from 'vue'
import type { VfkNavDropdownItemProps } from './types'

const props = withDefaults(defineProps<VfkNavDropdownItemProps>(), {
  href: undefined,
  target: undefined,
  rel: undefined,
  active: false,
  disabled: false,
  description: undefined,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

defineSlots<{
  /** 前置图标 */
  start?: () => unknown
  /** 主文案内容 */
  default?: () => unknown
  /** 描述文案（优先于 description 属性） */
  description?: () => unknown
  /** 后置辅助内容 */
  end?: () => unknown
}>()

const el = ref<HTMLElement | null>(null)

const resolvedRel = computed(
  () => props.rel ?? (props.target === '_blank' ? 'noopener noreferrer' : undefined),
)

function handleClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault()
    event.stopImmediatePropagation()
    return
  }
  emit('click', event)
}

defineExpose({
  el,
  focus: () => el.value?.focus(),
})
</script>

<template>
  <a
    v-if="href && !disabled"
    ref="el"
    class="vfk-nav-dropdown__item"
    :class="{ 'vfk-nav-dropdown__item--active': active }"
    :href="href"
    :target="target"
    :rel="resolvedRel"
    :aria-current="active ? 'page' : undefined"
    data-vfk-nav-item=""
    @click="handleClick"
  >
    <span v-if="$slots.start" class="vfk-nav-dropdown__item-start"><slot name="start" /></span>
    <span class="vfk-nav-dropdown__item-body">
      <span class="vfk-nav-dropdown__item-label"><slot /></span>
      <span v-if="description || $slots.description" class="vfk-nav-dropdown__item-desc">
        <slot name="description">{{ description }}</slot>
      </span>
    </span>
    <span v-if="$slots.end" class="vfk-nav-dropdown__item-end"><slot name="end" /></span>
  </a>

  <span
    v-else-if="href && disabled"
    ref="el"
    role="link"
    aria-disabled="true"
    class="vfk-nav-dropdown__item vfk-nav-dropdown__item--disabled"
    :class="{ 'vfk-nav-dropdown__item--active': active }"
    data-vfk-nav-item=""
  >
    <span v-if="$slots.start" class="vfk-nav-dropdown__item-start"><slot name="start" /></span>
    <span class="vfk-nav-dropdown__item-body">
      <span class="vfk-nav-dropdown__item-label"><slot /></span>
      <span v-if="description || $slots.description" class="vfk-nav-dropdown__item-desc">
        <slot name="description">{{ description }}</slot>
      </span>
    </span>
    <span v-if="$slots.end" class="vfk-nav-dropdown__item-end"><slot name="end" /></span>
  </span>

  <button
    v-else
    ref="el"
    type="button"
    class="vfk-nav-dropdown__item"
    :class="{
      'vfk-nav-dropdown__item--active': active,
      'vfk-nav-dropdown__item--disabled': disabled,
    }"
    :disabled="disabled"
    :aria-current="active ? 'page' : undefined"
    data-vfk-nav-item=""
    @click="handleClick"
  >
    <span v-if="$slots.start" class="vfk-nav-dropdown__item-start"><slot name="start" /></span>
    <span class="vfk-nav-dropdown__item-body">
      <span class="vfk-nav-dropdown__item-label"><slot /></span>
      <span v-if="description || $slots.description" class="vfk-nav-dropdown__item-desc">
        <slot name="description">{{ description }}</slot>
      </span>
    </span>
    <span v-if="$slots.end" class="vfk-nav-dropdown__item-end"><slot name="end" /></span>
  </button>
</template>
