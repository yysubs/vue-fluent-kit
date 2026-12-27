<script setup lang="ts">
import '@fluentui/web-components/menu.js'
import {
  cloneVNode,
  computed,
  defineComponent,
  Fragment,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  type StyleValue,
  type VNode,
} from 'vue'
import { isComposingKeyEvent, matchesPopoverOpen } from '../../utils/escape-stack'
import { MENU_CONTEXT_KEY } from './context'
import type { VfkMenuProps } from './types'

type MenuKeydownHandler = (event: KeyboardEvent) => boolean | void

interface FluentMenuElement extends HTMLElement {
  openMenu: (event?: Event) => void
  closeMenu: (event?: Event) => void
  toggleMenu: () => void
  focusTrigger: () => void
  focusMenuList: () => void
  menuKeydownHandler?: MenuKeydownHandler
}

function assignSlotToVNodes(vnodes: VNode[], slotName: string): VNode[] {
  return vnodes.map((vnode) => {
    if (vnode.type === Fragment && Array.isArray(vnode.children)) {
      return h(Fragment, null, assignSlotToVNodes(vnode.children as VNode[], slotName))
    }
    if (typeof vnode.type === 'symbol') {
      return vnode
    }
    return cloneVNode(vnode, { slot: slotName })
  })
}

/** 将原生 slot 属性直接附加到插槽子节点上，避免包裹额外元素破坏 anchor 定位与焦点 */
const SlotAssigner = defineComponent({
  name: 'VfkMenuSlotAssigner',
  props: {
    slotName: { type: String, required: true },
  },
  setup(slotProps, { slots }) {
    return () => assignSlotToVNodes(slots.default?.() ?? [], slotProps.slotName)
  },
})

const props = withDefaults(defineProps<VfkMenuProps>(), {
  openOnHover: false,
  openOnContext: false,
  closeOnScroll: false,
  persistOnItemClick: false,
  split: false,
  maxHeight: undefined,
})

const emit = defineEmits<{
  'open-change': [open: boolean, event: Event]
}>()

defineSlots<{
  /** 拆分模式主操作按钮 */
  'primary-action'?: () => unknown
  /** 触发菜单的按钮或元素 */
  trigger?: () => unknown
  /** 菜单列表（放置 VfkMenuList） */
  default?: () => unknown
}>()

const el = ref<FluentMenuElement | null>(null)
const rootListOpen = ref(false)
const rootListEl = ref<HTMLElement | null>(null)
let isUnmounted = false
let patchedNode: FluentMenuElement | null = null
let originalMenuKeydownHandler: MenuKeydownHandler | undefined

const menuStyle = computed<StyleValue>(() =>
  props.maxHeight ? { '--menu-max-height': props.maxHeight } : undefined,
)

function isMenuOpen(): boolean {
  const listNode = rootListEl.value ?? el.value?.querySelector('fluent-menu-list') ?? null
  const popoverState = matchesPopoverOpen(listNode)
  if (popoverState !== null) {
    return popoverState
  }
  return (
    rootListOpen.value ||
    el.value?.querySelector('[slot="trigger"]')?.getAttribute('aria-expanded') === 'true'
  )
}

function restoreKeydownHandler() {
  if (patchedNode && originalMenuKeydownHandler) {
    patchedNode.menuKeydownHandler = originalMenuKeydownHandler
  }
  patchedNode = null
  originalMenuKeydownHandler = undefined
}

function installKeydownHandler() {
  if (isUnmounted) return
  const node = el.value
  if (!node || typeof node.menuKeydownHandler !== 'function' || patchedNode === node) {
    return
  }
  const original = node.menuKeydownHandler
  patchedNode = node
  originalMenuKeydownHandler = original
  node.menuKeydownHandler = function wrappedMenuKeydownHandler(
    this: FluentMenuElement,
    event: KeyboardEvent,
  ) {
    if (event.key === 'Escape') {
      // FAST 模板事件绑定中，返回值不为 true 会自动调用 preventDefault()，放行分支必须返回 true
      if (isComposingKeyEvent(event) || event.defaultPrevented || !isMenuOpen()) {
        return true
      }
      const result = original.call(this, event)
      event.preventDefault()
      event.stopPropagation()
      return result
    }
    return original.call(this, event)
  }
}

onMounted(() => {
  installKeydownHandler()
  if (
    !patchedNode &&
    typeof customElements !== 'undefined' &&
    typeof customElements.whenDefined === 'function'
  ) {
    void customElements.whenDefined('fluent-menu').then(() => {
      if (isUnmounted) return
      void nextTick(installKeydownHandler)
    })
  }
})

onBeforeUnmount(() => {
  isUnmounted = true
  restoreKeydownHandler()
})

provide(MENU_CONTEXT_KEY, {
  notifyOpenChange: (open, event) => emit('open-change', open, event),
  setRootListOpen: (open) => {
    rootListOpen.value = open
  },
  registerRootList: (node) => {
    rootListEl.value = node
  },
})

defineExpose({
  el,
  openMenu: (event?: Event) => el.value?.openMenu(event),
  closeMenu: (event?: Event) => el.value?.closeMenu(event),
  toggleMenu: () => el.value?.toggleMenu(),
  focusTrigger: () => el.value?.focusTrigger(),
  focusMenuList: () => el.value?.focusMenuList(),
})
</script>

<template>
  <fluent-menu
    ref="el"
    :style="menuStyle"
    :open-on-hover.attr="openOnHover ? '' : undefined"
    :open-on-context.attr="openOnContext ? '' : undefined"
    :close-on-scroll.attr="closeOnScroll ? '' : undefined"
    :persist-on-item-click.attr="persistOnItemClick ? '' : undefined"
    :split.attr="split ? '' : undefined"
  >
    <SlotAssigner v-if="$slots['primary-action']" slot-name="primary-action">
      <slot name="primary-action" />
    </SlotAssigner>
    <SlotAssigner v-if="$slots.trigger" slot-name="trigger">
      <slot name="trigger" />
    </SlotAssigner>
    <slot />
  </fluent-menu>
</template>
