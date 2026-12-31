<script lang="ts">
import '@fluentui/web-components/tooltip.js'
import {
  cloneVNode,
  defineComponent,
  Fragment,
  h,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  watch,
  type PropType,
  type SlotsType,
  type VNode,
} from 'vue'
import {
  matchesPopoverOpen,
  registerEscapeLayer,
  type EscapeLayerHandle,
} from '../../utils/escape-stack'
import {
  computeFloatingPosition,
  resolveAnchorRect,
  type FloatingPlacement,
} from '../../utils/floating-position'
import type { TooltipPositioning, VfkTooltipProps } from './types'

const DEFAULT_TOOLTIP_DELAY = 250
const TOOLTIP_OFFSET = 4
const VIEWPORT_MARGIN = 8

interface FluentTooltipElement extends HTMLElement {
  anchor: string
  positioning?: TooltipPositioning
  delay?: number | null
  defaultDelay?: number
  anchorElement?: HTMLElement | null
  anchorPositioningReady?: boolean
  anchorPositioningStyleElement?: HTMLStyleElement | null
  showTooltip: (delay?: number | null) => void
  hideTooltip: (delay?: number | null) => void
  setFallbackStyles: () => Promise<void>
}

function supportsCssAnchorPositioning(): boolean {
  return (
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('anchor-name: --a')
  )
}

function hasCssAnchorPolyfill(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as Window & { CSS_ANCHOR_POLYFILL?: unknown }).CSS_ANCHOR_POLYFILL === 'function'
  )
}

function needsJsFallbackPositioning(): boolean {
  return !supportsCssAnchorPositioning() && !hasCssAnchorPolyfill()
}

function normalizeDelay(value: number | null | undefined, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return fallback
  }
  return value
}

function mapTooltipPlacement(positioning: TooltipPositioning): {
  placement: FloatingPlacement
  crossAlign?: 'top' | 'bottom'
} {
  switch (positioning) {
    case 'above':
      return { placement: 'top' }
    case 'above-start':
      return { placement: 'top-start' }
    case 'above-end':
      return { placement: 'top-end' }
    case 'below':
      return { placement: 'bottom' }
    case 'below-start':
      return { placement: 'bottom-start' }
    case 'below-end':
      return { placement: 'bottom-end' }
    case 'before':
      return { placement: 'start' }
    case 'before-top':
      return { placement: 'start', crossAlign: 'top' }
    case 'before-bottom':
      return { placement: 'start', crossAlign: 'bottom' }
    case 'after':
      return { placement: 'end' }
    case 'after-top':
      return { placement: 'end', crossAlign: 'top' }
    case 'after-bottom':
      return { placement: 'end', crossAlign: 'bottom' }
  }
}

function clampCoordinate(value: number, min: number, max: number): number {
  if (max < min) {
    return min
  }
  return Math.min(Math.max(value, min), max)
}

/** 给触发元素注入锚点 id，返回处理后的节点与被工具提示引用的 id */
function injectAnchorId(
  vnodes: VNode[],
  generatedId: string,
): { nodes: VNode[]; anchorId: string } {
  let anchorId = generatedId
  let assigned = false

  const walk = (nodes: VNode[]): VNode[] =>
    nodes.map((vnode) => {
      if (vnode.type === Fragment && Array.isArray(vnode.children)) {
        return h(Fragment, null, walk(vnode.children as VNode[]))
      }
      if (assigned || typeof vnode.type === 'symbol') {
        return vnode
      }
      assigned = true
      const existing = vnode.props?.id
      if (typeof existing === 'string' && existing.length > 0) {
        anchorId = existing
        return vnode
      }
      return cloneVNode(vnode, { id: generatedId })
    })

  return { nodes: walk(vnodes), anchorId }
}

/**
 * 需要同时渲染触发元素与提示元素并共享锚点 id，因此在渲染函数里组织输出，不使用 SFC 模板。
 */
export default defineComponent({
  name: 'VfkTooltip',
  inheritAttrs: false,
  slots: Object as SlotsType<{
    /** 触发元素（按钮、图标等），会被自动注入 id 作为锚点 */
    default?: () => VNode[]
    /** 富文本提示内容，优先于 text */
    content?: () => VNode[]
  }>,
  props: {
    /** 提示文字，未传 #content 插槽时生效 */
    text: { type: String, default: undefined },
    /** 触发元素的 id，不传时自动为默认插槽的第一个元素生成并注入 id */
    anchor: { type: String, default: undefined },
    /** 提示相对锚点的方位 */
    positioning: {
      type: String as PropType<TooltipPositioning>,
      default: 'above' as TooltipPositioning,
    },
    /** 悬停显示延迟，单位毫秒，聚焦时立即显示 */
    delay: { type: Number, default: undefined },
  },
  setup(props: VfkTooltipProps, { slots, attrs, expose }) {
    const generatedId = useId()
    const el = ref<FluentTooltipElement | null>(null)
    let isVisible = false
    let isUnmounted = false
    let escapeHandle: EscapeLayerHandle | null = null
    let showTimer: ReturnType<typeof setTimeout> | null = null
    let hideTimer: ReturnType<typeof setTimeout> | null = null
    let showToken = 0
    let fallbackListenersAttached = false

    let patchedNode: FluentTooltipElement | null = null
    let originalShowTooltip: FluentTooltipElement['showTooltip'] | undefined
    let originalHideTooltip: FluentTooltipElement['hideTooltip'] | undefined
    let originalSetFallbackStyles: FluentTooltipElement['setFallbackStyles'] | undefined

    function clearTimers() {
      if (showTimer !== null) {
        clearTimeout(showTimer)
        showTimer = null
      }
      if (hideTimer !== null) {
        clearTimeout(hideTimer)
        hideTimer = null
      }
    }

    function resolveAnchorEl(node: FluentTooltipElement): Element | null {
      if (node.anchorElement) {
        return node.anchorElement
      }
      if (typeof document === 'undefined' || !node.anchor) {
        return null
      }
      return document.getElementById(node.anchor)
    }

    function updateFallbackPosition(node: FluentTooltipElement) {
      if (typeof document === 'undefined' || typeof window === 'undefined') {
        return
      }
      const anchorEl = resolveAnchorEl(node)
      const anchorRect = resolveAnchorRect(anchorEl)
      if (!anchorRect || !anchorEl) {
        return
      }
      const viewportWidth = document.documentElement.clientWidth || window.innerWidth
      const viewportHeight = document.documentElement.clientHeight || window.innerHeight
      const { placement, crossAlign } = mapTooltipPlacement(
        node.positioning ?? props.positioning ?? 'above',
      )
      const surfaceRect = node.getBoundingClientRect()
      const surfaceWidth = node.offsetWidth || surfaceRect.width
      const surfaceHeight = node.offsetHeight || surfaceRect.height
      const result = computeFloatingPosition({
        anchor: anchorRect,
        surfaceWidth,
        surfaceHeight,
        viewportWidth,
        viewportHeight,
        placement,
        rtl: getComputedStyle(anchorEl).direction === 'rtl',
        offset: TOOLTIP_OFFSET,
        withArrow: false,
        viewportMargin: VIEWPORT_MARGIN,
      })

      let top = result.top
      if (crossAlign === 'top') {
        top = Math.round(
          clampCoordinate(
            anchorRect.top,
            VIEWPORT_MARGIN,
            viewportHeight - surfaceHeight - VIEWPORT_MARGIN,
          ),
        )
      } else if (crossAlign === 'bottom') {
        top = Math.round(
          clampCoordinate(
            anchorRect.bottom - surfaceHeight,
            VIEWPORT_MARGIN,
            viewportHeight - surfaceHeight - VIEWPORT_MARGIN,
          ),
        )
      }

      node.style.position = 'fixed'
      node.style.inset = 'auto'
      node.style.margin = '0'
      node.style.left = `${result.left}px`
      node.style.top = `${top}px`
    }

    function handleFallbackReposition() {
      const node = el.value
      if (!node || !isTooltipOpen(node)) {
        return
      }
      updateFallbackPosition(node)
    }

    function attachFallbackPositionListeners() {
      if (fallbackListenersAttached || typeof window === 'undefined') {
        return
      }
      fallbackListenersAttached = true
      window.addEventListener('resize', handleFallbackReposition)
      window.addEventListener('scroll', handleFallbackReposition, true)
    }

    function detachFallbackPositionListeners() {
      if (!fallbackListenersAttached || typeof window === 'undefined') {
        return
      }
      fallbackListenersAttached = false
      window.removeEventListener('resize', handleFallbackReposition)
      window.removeEventListener('scroll', handleFallbackReposition, true)
    }

    function removeInjectedFallbackStyle(node: FluentTooltipElement | null) {
      if (!node?.anchorPositioningStyleElement) {
        return
      }
      node.anchorPositioningStyleElement.remove()
      node.anchorPositioningStyleElement = null
    }

    function isTooltipOpen(node: FluentTooltipElement): boolean {
      const state = matchesPopoverOpen(node)
      if (state !== null) {
        return state
      }
      return isVisible || node.getAttribute('aria-hidden') === 'false'
    }

    function isHovered(node: FluentTooltipElement): boolean {
      const anchorEl = resolveAnchorEl(node)
      try {
        return node.matches(':hover') || Boolean(anchorEl?.matches(':hover'))
      } catch {
        return false
      }
    }

    function unregisterEscape() {
      escapeHandle?.unregister()
      escapeHandle = null
    }

    function setVisible(visible: boolean) {
      if (visible === isVisible) {
        return
      }
      isVisible = visible
      if (!visible) {
        unregisterEscape()
        return
      }
      if (escapeHandle) {
        return
      }
      escapeHandle = registerEscapeLayer((event) => {
        if (!isVisible) {
          return false
        }
        const node = el.value
        if (!node) {
          setVisible(false)
          return false
        }
        const openState = matchesPopoverOpen(node)
        if (openState === false) {
          detachFallbackPositionListeners()
          setVisible(false)
          return false
        }
        event.preventDefault()
        clearTimers()
        showToken += 1
        closeTooltipNow(node)
        return true
      })
    }

    function openTooltipNow(node: FluentTooltipElement) {
      if (isUnmounted || !node.isConnected) {
        return
      }
      node.setAttribute('aria-hidden', 'false')
      const useJsFallback = needsJsFallbackPositioning()
      if (useJsFallback) {
        node.style.visibility = 'hidden'
      }
      if (typeof node.showPopover === 'function' && matchesPopoverOpen(node) !== true) {
        try {
          node.showPopover()
        } catch {
          // 兼容环境不支持 Popover API 或节点已断开连接的情况
        }
      }
      if (useJsFallback) {
        updateFallbackPosition(node)
        node.style.visibility = ''
        attachFallbackPositionListeners()
      }
      setVisible(true)
    }

    function closeTooltipNow(node: FluentTooltipElement) {
      detachFallbackPositionListeners()
      if (
        isTooltipOpen(node) &&
        typeof node.hidePopover === 'function' &&
        matchesPopoverOpen(node) !== false
      ) {
        try {
          node.hidePopover()
        } catch {
          // 兼容环境不支持 Popover API 或元素当前已关闭的情况
        }
      }
      node.setAttribute('aria-hidden', 'true')
      setVisible(false)
    }

    function scheduleShow(node: FluentTooltipElement, delay: number | null | undefined, token: number) {
      const wait = normalizeDelay(delay, node.defaultDelay ?? DEFAULT_TOOLTIP_DELAY)
      if (wait === 0) {
        openTooltipNow(node)
        return
      }
      showTimer = setTimeout(() => {
        showTimer = null
        if (isUnmounted || token !== showToken || !node.isConnected) {
          return
        }
        openTooltipNow(node)
      }, wait)
    }

    function restorePatchedMethods() {
      if (!patchedNode) {
        return
      }
      if (originalShowTooltip) {
        patchedNode.showTooltip = originalShowTooltip
      }
      if (originalHideTooltip) {
        patchedNode.hideTooltip = originalHideTooltip
      }
      if (originalSetFallbackStyles) {
        patchedNode.setFallbackStyles = originalSetFallbackStyles
      }
      patchedNode = null
      originalShowTooltip = undefined
      originalHideTooltip = undefined
      originalSetFallbackStyles = undefined
    }

    function installPatchedMethods() {
      if (isUnmounted) {
        return
      }
      const node = el.value
      if (!node || patchedNode === node) {
        return
      }
      restorePatchedMethods()
      patchedNode = node
      originalShowTooltip = node.showTooltip
      originalHideTooltip = node.hideTooltip
      originalSetFallbackStyles = node.setFallbackStyles

      node.setFallbackStyles = async function wrappedSetFallbackStyles(this: FluentTooltipElement) {
        if (supportsCssAnchorPositioning()) {
          this.anchorPositioningReady = true
          return
        }
        if (hasCssAnchorPolyfill() && originalSetFallbackStyles) {
          await originalSetFallbackStyles.call(this)
          return
        }
        removeInjectedFallbackStyle(this)
        this.anchorPositioningReady = true
        if (isTooltipOpen(this)) {
          updateFallbackPosition(this)
        }
      }

      node.showTooltip = function wrappedShowTooltip(
        this: FluentTooltipElement,
        delay?: number | null,
      ) {
        clearTimers()
        const token = ++showToken
        if (isUnmounted || !this.isConnected) {
          return
        }
        if (!this.anchorPositioningReady) {
          void this.setFallbackStyles().then(() => {
            if (isUnmounted || token !== showToken || !this.isConnected) {
              return
            }
            if (!this.anchorPositioningReady) {
              this.anchorPositioningReady = true
            }
            // 等待定位准备完成后直接调度展示，不递归调用 showTooltip 避免微任务死循环
            scheduleShow(this, delay, token)
          })
          return
        }
        scheduleShow(this, delay, token)
      }

      node.hideTooltip = function wrappedHideTooltip(
        this: FluentTooltipElement,
        delay?: number | null,
      ) {
        clearTimers()
        showToken += 1
        if (!isTooltipOpen(this)) {
          return
        }
        const wait = normalizeDelay(delay, this.defaultDelay ?? DEFAULT_TOOLTIP_DELAY)
        const performHide = () => {
          if (isUnmounted || isHovered(this)) {
            return
          }
          closeTooltipNow(this)
        }
        if (wait === 0) {
          performHide()
          return
        }
        hideTimer = setTimeout(() => {
          hideTimer = null
          performHide()
        }, wait)
      }

      if (needsJsFallbackPositioning()) {
        removeInjectedFallbackStyle(node)
        node.anchorPositioningReady = true
      }
    }

    function handleToggleState(event: Event) {
      if (event.target !== el.value) {
        return
      }
      const newState = (event as Event & { newState?: string }).newState
      if (newState === 'open') {
        setVisible(true)
        return
      }
      if (newState === 'closed') {
        detachFallbackPositionListeners()
        setVisible(false)
      }
    }

    watch(
      () => props.positioning,
      () => {
        const node = el.value
        if (node && needsJsFallbackPositioning() && isTooltipOpen(node)) {
          updateFallbackPosition(node)
        }
      },
      { flush: 'post' },
    )

    onMounted(() => {
      installPatchedMethods()
    })

    onBeforeUnmount(() => {
      isUnmounted = true
      showToken += 1
      clearTimers()
      detachFallbackPositionListeners()
      removeInjectedFallbackStyle(el.value)
      restorePatchedMethods()
      isVisible = false
      unregisterEscape()
    })

    expose({ el })

    return () => {
      const triggerNodes = slots.default?.() ?? []
      let nodes = triggerNodes
      let anchorId = props.anchor

      if (!anchorId) {
        const result = injectAnchorId(triggerNodes, generatedId)
        nodes = result.nodes
        anchorId = result.anchorId
      }

      return [
        ...nodes,
        h(
          'fluent-tooltip',
          mergeProps(attrs, {
            ref: el,
            // 官方元素的 anchor / positioning / delay 只从属性读取，不反射，渲染函数里用 ^ 前缀强制写属性
            '^anchor': anchorId,
            '^positioning': props.positioning,
            '^delay': props.delay,
            onBeforetoggle: handleToggleState,
            onToggle: handleToggleState,
            onMouseleave: () => {
              const node = el.value
              if (node && isTooltipOpen(node)) {
                node.hideTooltip(node.delay)
              }
            },
          }),
          slots.content ? slots.content() : props.text,
        ),
      ]
    }
  },
})
</script>
