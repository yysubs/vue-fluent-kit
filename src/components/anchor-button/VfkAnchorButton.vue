<script setup lang="ts">
import '@fluentui/web-components/anchor-button.js'
import { computed, ref, useAttrs, useSlots } from 'vue'
import { mapAnchorControlAriaAttrs } from '../../utils/anchor-aria'
import type { VfkAnchorButtonProps } from './types'

interface FluentAnchorButtonElement extends HTMLElement {
  focus: () => void
  blur: () => void
}

const props = withDefaults(defineProps<VfkAnchorButtonProps>(), {
  href: undefined,
  target: undefined,
  rel: undefined,
  download: undefined,
  hreflang: undefined,
  type: undefined,
  ping: undefined,
  referrerpolicy: undefined,
  appearance: 'secondary',
  shape: 'rounded',
  size: 'medium',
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

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
const slots = useSlots()
const el = ref<FluentAnchorButtonElement | null>(null)
const hostAttrs = computed(() => mapAnchorControlAriaAttrs(attrs))

/** 官方 fluent-anchor-button 默认即为 secondary，未传 appearance 属性时呈现次级按钮样式 */
const nativeAppearance = computed(() =>
  props.appearance === 'secondary' ? undefined : props.appearance,
)

const isIconOnly = computed(() => {
  if (props.iconOnly !== undefined) return props.iconOnly
  return !slots.default && (Boolean(slots.start) || Boolean(slots.end))
})

function handleClick(event: MouseEvent) {
  emit('click', event)
}

defineExpose({
  el,
  focus: () => el.value?.focus(),
  blur: () => el.value?.blur(),
})
</script>

<template>
  <fluent-anchor-button
    v-bind="hostAttrs"
    ref="el"
    :appearance="nativeAppearance"
    :shape="shape"
    :size="size"
    :icon-only.attr="isIconOnly ? '' : undefined"
    :href.attr="href"
    :target.attr="target"
    :rel.attr="rel"
    :download.attr="download"
    :hreflang.attr="hreflang"
    :type.attr="type"
    :ping.attr="ping"
    :referrerpolicy.attr="referrerpolicy"
    @click="handleClick"
  >
    <span v-if="$slots.start" slot="start" class="vfk-slot-inline"><slot name="start" /></span>
    <slot />
    <span v-if="$slots.end" slot="end" class="vfk-slot-inline"><slot name="end" /></span>
  </fluent-anchor-button>
</template>
