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

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

function handleClick(event: MouseEvent) {
  emit('click', event)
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
    @click="handleClick"
  >
    <span v-if="$slots.start" class="vfk-link__icon vfk-link__icon--start">
      <slot name="start" />
    </span>
    <slot />
    <span v-if="$slots.end" class="vfk-link__icon vfk-link__icon--end">
      <slot name="end" />
    </span>
  </fluent-link>
</template>
