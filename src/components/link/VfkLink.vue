<script setup lang="ts">
import '@fluentui/web-components/link.js'
import { ref } from 'vue'
import type { VfkLinkProps } from './types'

withDefaults(defineProps<VfkLinkProps>(), {
  href: undefined,
  target: undefined,
  rel: undefined,
  download: undefined,
  hreflang: undefined,
  type: undefined,
  ping: undefined,
  referrerpolicy: undefined,
  appearance: undefined,
  inline: false,
})

defineSlots<{
  /** 链接文字 */
  default?: () => unknown
  /** 前置图标 */
  start?: () => unknown
  /** 后置图标 */
  end?: () => unknown
}>()

const el = ref<HTMLElement | null>(null)
const anchorRef = ref<HTMLAnchorElement | null>(null)

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

/** 宿主元素上的点击（无 href 或点击落在原生链接之外时） */
function handleHostClick(event: MouseEvent) {
  emit('click', event)
}

/** 原生链接的点击：阻止冒泡以免官方 handler 再跳一次，同时把事件透给使用方 */
function handleAnchorClick(event: MouseEvent) {
  emit('click', event)
}

/** 键盘 Enter 激活：转发到原生 <a> 的 click，使外部 @click 与 preventDefault() 一致生效 */
function handleHostKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && anchorRef.value) {
    event.preventDefault()
    event.stopImmediatePropagation()
    anchorRef.value.click()
  }
}

defineExpose({ el })
</script>

<template>
  <fluent-link
    ref="el"
    :href.attr="href"
    :target.attr="target"
    :rel.attr="rel"
    :download.attr="download"
    :hreflang.attr="hreflang"
    :type.attr="type"
    :ping.attr="ping"
    :referrerpolicy.attr="referrerpolicy"
    :appearance.attr="appearance"
    :inline.attr="inline ? '' : undefined"
    @click="handleHostClick"
    @keydown.capture="handleHostKeydown"
  >
    <a
      v-if="href"
      ref="anchorRef"
      class="vfk-link__anchor"
      :href="href"
      :target="target"
      :rel="rel"
      :download="download"
      :hreflang="hreflang"
      :type="type"
      :ping="ping"
      :referrerpolicy="referrerpolicy"
      tabindex="-1"
      @click.stop="handleAnchorClick"
    >
      <span v-if="$slots.start" class="vfk-link__icon vfk-link__icon--start">
        <slot name="start" />
      </span>
      <slot />
      <span v-if="$slots.end" class="vfk-link__icon vfk-link__icon--end">
        <slot name="end" />
      </span>
    </a>
    <template v-else>
      <span v-if="$slots.start" class="vfk-link__icon vfk-link__icon--start">
        <slot name="start" />
      </span>
      <slot />
      <span v-if="$slots.end" class="vfk-link__icon vfk-link__icon--end">
        <slot name="end" />
      </span>
    </template>
  </fluent-link>
</template>
