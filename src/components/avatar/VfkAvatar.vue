<script setup lang="ts">
import '@fluentui/web-components/avatar.js'
import { computed, ref, useSlots } from 'vue'
import { getCjkInitial } from './initials'
import type { VfkAvatarProps } from './types'

const props = withDefaults(defineProps<VfkAvatarProps>(), {
  name: undefined,
  initials: undefined,
  src: undefined,
  alt: undefined,
  size: undefined,
  color: undefined,
  colorId: undefined,
  active: undefined,
  shape: undefined,
  appearance: undefined,
})

defineSlots<{
  /** 自定义内容（图片、图标或文字），覆盖 src 与首字母 */
  default?: () => unknown
  /** 右下角状态角标 */
  badge?: () => unknown
}>()

const slots = useSlots()
const el = ref<HTMLElement | null>(null)

/** 显式 initials 优先；官方不处理中日韩字符，这里取名称里第一个中日韩字符 */
const resolvedInitials = computed(() => props.initials || getCjkInitial(props.name))

/** 未传默认插槽时才用 src 生成图片，避免和自定义内容重复 */
const showImage = computed(() => Boolean(props.src) && !slots.default)
const imageAlt = computed(() => props.alt ?? props.name ?? '')

defineExpose({ el })
</script>

<template>
  <fluent-avatar
    ref="el"
    :name.attr="name"
    :initials.attr="resolvedInitials"
    :size.attr="size"
    :color.attr="color"
    :color-id.attr="colorId"
    :active.attr="active"
    :shape.attr="shape"
    :appearance.attr="appearance"
  >
    <img v-if="showImage" :src="src" :alt="imageAlt" />
    <slot />
    <span v-if="$slots.badge" slot="badge" class="vfk-avatar__badge"><slot name="badge" /></span>
  </fluent-avatar>
</template>
