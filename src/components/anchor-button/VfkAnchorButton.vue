<script setup lang="ts">
import '@fluentui/web-components/anchor-button.js'
import { computed, ref, useSlots } from 'vue'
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

const slots = useSlots()
const el = ref<FluentAnchorButtonElement | null>(null)

/** 官方 fluent-anchor-button 默认即为 secondary，未传 appearance 属性时呈现次级按钮样式 */
const nativeAppearance = computed(() =>
  props.appearance === 'secondary' ? undefined : props.appearance,
)

const isIconOnly = computed(() => {
  if (props.iconOnly !== undefined) return props.iconOnly
  return !slots.default && (Boolean(slots.start) || Boolean(slots.end))
})

/** 官方元素连接后追加的代理 <a>，点击与 Enter 激活都经由它完成跳转 */
function proxyAnchor() {
  return el.value?.querySelector(':scope > a') ?? null
}

/**
 * 官方处理用户点击时会通过代理 <a> 再派发一次 click 完成跳转。
 * 记下用户事件，代理事件在同一轮派发中到达时不再向上派发，也不再继续冒泡
 */
let primaryClick: MouseEvent | null = null

function handleClickCapture(event: MouseEvent) {
  if (event.target === proxyAnchor()) return
  primaryClick = event
  const current = event
  queueMicrotask(() => {
    if (primaryClick === current) primaryClick = null
  })
}

function handleClick(event: MouseEvent) {
  if (event.target === proxyAnchor()) {
    if (primaryClick) {
      event.stopPropagation()
      return
    }
    emit('click', event)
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
  <fluent-anchor-button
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
    @click.capture="handleClickCapture"
    @click="handleClick"
  >
    <span v-if="$slots.start" slot="start" class="vfk-slot-inline"><slot name="start" /></span>
    <slot />
    <span v-if="$slots.end" slot="end" class="vfk-slot-inline"><slot name="end" /></span>
  </fluent-anchor-button>
</template>
