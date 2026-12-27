<script setup lang="ts">
import '@fluentui/web-components/menu-list.js'
import { inject, onBeforeUnmount, onMounted, provide, ref } from 'vue'
import {
  matchesPopoverOpen,
  registerEscapeLayer,
  type EscapeLayerHandle,
} from '../../utils/escape-stack'
import { MENU_CONTEXT_KEY, MENU_LIST_CONTEXT_KEY } from './context'

interface FluentMenuListElement extends HTMLElement {
  focus: () => void
  blur: () => void
}

const emit = defineEmits<{
  select: [value: string | undefined, event: Event]
  toggle: [open: boolean, event: Event]
}>()

defineSlots<{
  /** 菜单项与分隔线列表 */
  default?: () => unknown
}>()

const el = ref<FluentMenuListElement | null>(null)
const menuContext = inject(MENU_CONTEXT_KEY, null)
const parentListContext = inject(MENU_LIST_CONTEXT_KEY, null)
const isRootMenuList = Boolean(menuContext && !parentListContext)
const isStandaloneSubmenu = !menuContext && parentListContext !== null

let submenuOpen = false
let escapeHandle: EscapeLayerHandle | null = null

function unregisterSubmenuEscape() {
  escapeHandle?.unregister()
  escapeHandle = null
}

function setSubmenuOpen(open: boolean) {
  if (!isStandaloneSubmenu || open === submenuOpen) return
  submenuOpen = open
  if (!open) {
    unregisterSubmenuEscape()
    return
  }
  if (escapeHandle) return
  escapeHandle = registerEscapeLayer((event) => {
    if (!submenuOpen) return false
    const popoverState = matchesPopoverOpen(el.value)
    if (popoverState === false) {
      setSubmenuOpen(false)
      return false
    }
    event.preventDefault()
    try {
      el.value?.hidePopover?.()
    } catch {
      // 兼容环境不支持 Popover API 或元素当前已关闭的情况
    }
    setSubmenuOpen(false)
    return true
  })
}

provide(MENU_LIST_CONTEXT_KEY, {
  notifySelect: (value, event) => {
    emit('select', value, event)
    parentListContext?.notifySelect(value, event)
  },
})

function handleBeforeToggle(event: Event) {
  if (event.target !== el.value) return
  const toggleEvent = event as Event & { newState?: string }
  if (toggleEvent.newState !== 'open' && toggleEvent.newState !== 'closed') return
  const open = toggleEvent.newState === 'open'
  if (isRootMenuList) {
    menuContext?.setRootListOpen(open)
  } else {
    setSubmenuOpen(open)
  }
}

function handleToggle(event: Event) {
  if (event.target !== el.value) return
  const toggleEvent = event as Event & { newState?: string }
  if (!toggleEvent.newState) return
  const open = toggleEvent.newState === 'open'
  if (isRootMenuList) {
    menuContext?.setRootListOpen(open)
    menuContext?.notifyOpenChange(open, event)
  } else {
    setSubmenuOpen(open)
  }
  emit('toggle', open, event)
}

onMounted(() => {
  if (isRootMenuList) {
    menuContext?.registerRootList(el.value)
  }
})

onBeforeUnmount(() => {
  if (isRootMenuList) {
    menuContext?.registerRootList(null)
    menuContext?.setRootListOpen(false)
  }
  submenuOpen = false
  unregisterSubmenuEscape()
})

defineExpose({
  el,
  focus: () => el.value?.focus(),
  blur: () => el.value?.blur(),
})
</script>

<template>
  <fluent-menu-list ref="el" @beforetoggle="handleBeforeToggle" @toggle="handleToggle">
    <slot />
  </fluent-menu-list>
</template>
