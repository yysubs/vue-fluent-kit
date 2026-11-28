<script setup lang="ts">
import '@fluentui/web-components/message-bar.js'
import { computed, ref } from 'vue'
import VfkButton from '../button/VfkButton.vue'
import type { VfkMessageBarProps } from './types'

interface FluentMessageBarElement extends HTMLElement {
  dismissMessageBar: () => void
}

const props = withDefaults(defineProps<VfkMessageBarProps>(), {
  intent: 'info',
  layout: 'singleline',
  shape: 'rounded',
  icon: true,
  dismissible: false,
  dismissLabel: '关闭',
})

const emit = defineEmits<{
  dismiss: [event: Event]
}>()

defineSlots<{
  /** 提示正文 */
  default?: () => unknown
  /** 自定义前置图标 */
  icon?: () => unknown
  /** 行尾操作按钮组 */
  actions?: () => unknown
  /** 自定义关闭按钮 */
  dismiss?: () => unknown
}>()

const el = ref<FluentMessageBarElement | null>(null)

/** 状态图标跟随 intent 取状态色；官方给 ::slotted([slot='icon']) 设了中性色，这里用内联样式覆盖 */
const iconColor = computed(() => {
  switch (props.intent) {
    case 'success':
      return 'var(--colorPaletteGreenForeground1)'
    case 'warning':
      return 'var(--colorPaletteDarkOrangeForeground1)'
    case 'error':
      return 'var(--colorPaletteRedForeground1)'
    default:
      return 'var(--colorNeutralForeground3)'
  }
})

function handleDismiss(event: Event) {
  emit('dismiss', event)
}

/** 命令式关闭，复用官方的 dismiss 事件派发 */
function dismiss() {
  el.value?.dismissMessageBar()
}

defineExpose({ el, dismiss })
</script>

<template>
  <fluent-message-bar
    ref="el"
    :intent.attr="intent"
    :layout.attr="layout"
    :shape.attr="shape"
    @dismiss="handleDismiss"
  >
    <span
      v-if="icon || $slots.icon"
      slot="icon"
      class="vfk-message-bar__icon"
      :style="{ color: iconColor }"
    >
      <slot name="icon">
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <template v-if="intent === 'success'">
            <circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.5" />
            <path
              d="m6.75 10.25 2 2 4.5-5"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </template>
          <template v-else-if="intent === 'warning'">
            <path
              d="M10 3.25 2.9 15.4a.8.8 0 0 0 .7 1.2h12.8a.8.8 0 0 0 .7-1.2L10 3.25Z"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linejoin="round"
            />
            <path d="M10 8v3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            <circle cx="10" cy="14" r="0.9" fill="currentColor" />
          </template>
          <template v-else-if="intent === 'error'">
            <circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.5" />
            <path d="M10 6.25v4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            <circle cx="10" cy="13.5" r="0.9" fill="currentColor" />
          </template>
          <template v-else>
            <circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.5" />
            <path d="M10 9v4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            <circle cx="10" cy="6.4" r="0.9" fill="currentColor" />
          </template>
        </svg>
      </slot>
    </span>

    <slot />

    <span v-if="$slots.actions" slot="actions" class="vfk-message-bar__actions">
      <slot name="actions" />
    </span>

    <span v-if="dismissible || $slots.dismiss" slot="dismiss" class="vfk-message-bar__dismiss">
      <slot name="dismiss">
        <VfkButton
          appearance="subtle"
          shape="rounded"
          size="small"
          icon-only
          :aria-label="dismissLabel"
          @click="dismiss"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path
              d="m1 1 10 10M11 1 1 11"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
            />
          </svg>
        </VfkButton>
      </slot>
    </span>
  </fluent-message-bar>
</template>
