<script setup lang="ts">
import { computed, ref, useSlots } from 'vue'
import type { VfkCardHeaderProps } from './types'

const props = withDefaults(defineProps<VfkCardHeaderProps>(), {
  header: undefined,
  description: undefined,
})

defineSlots<{
  /** 头部左侧图片或图标 */
  image?: () => unknown
  /** 标题内容（优先于 header 属性） */
  header?: () => unknown
  /** 说明内容（优先于 description 属性） */
  description?: () => unknown
  /** 头部右侧操作 */
  action?: () => unknown
}>()

const slots = useSlots()
const el = ref<HTMLDivElement | null>(null)

const hasBody = computed(
  () => Boolean(props.header) || Boolean(slots.header) || Boolean(props.description) || Boolean(slots.description),
)

defineExpose({ el })
</script>

<template>
  <div ref="el" class="vfk-card-header">
    <span v-if="$slots.image" class="vfk-card-header__image">
      <slot name="image" />
    </span>
    <div v-if="hasBody" class="vfk-card-header__body">
      <div v-if="header || $slots.header" class="vfk-card-header__header">
        <slot name="header">{{ header }}</slot>
      </div>
      <div v-if="description || $slots.description" class="vfk-card-header__description">
        <slot name="description">{{ description }}</slot>
      </div>
    </div>
    <span v-if="$slots.action" class="vfk-card-header__action">
      <slot name="action" />
    </span>
  </div>
</template>
