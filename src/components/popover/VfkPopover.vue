<script lang="ts">
import {
  cloneVNode,
  defineComponent,
  Fragment,
  h,
  mergeProps,
  nextTick,
  onBeforeUnmount,
  ref,
  Teleport,
  useId,
  watch,
  type PropType,
  type StyleValue,
  type VNode,
} from 'vue'
import {
  isComposingKeyEvent,
  isEscapeHandled,
  markEscapeHandled,
  registerEscapeLayer,
  type EscapeLayerHandle,
} from '../../utils/escape-stack'
import {
  computeFloatingPosition,
  resolveAnchorRect,
  type PhysicalPlacement,
} from '../../utils/floating-position'
import { registerOpenOverlay, type OverlayMutexHandle } from '../../utils/overlay-mutex'
import type {
  PopoverAppearance,
  PopoverPlacement,
  PopoverRole,
  PopoverSize,
  PopoverSurfaceClass,
  VfkPopoverProps,
} from './types'

/** 浮层与视口四边的留白（px） */
const VIEWPORT_MARGIN = 8
/** 箭头旋转方块的边长（px），同时作为开启箭头时额外预留的间距 */
const ARROW_SIZE = 8
/** 悬停移出后默认延迟关闭的时间（ms），方便指针从触发元素移入浮层 */
const DEFAULT_HOVER_CLOSE_DELAY = 200

/** 给触发插槽的第一个元素注入浮层的 aria 关联，返回处理后的节点 */
function injectTriggerA11y(
  nodes: VNode[],
  hasPopup: string | undefined,
  expanded: boolean,
  controls: string | undefined,
): VNode[] {
  let assigned = false

  const walk = (list: VNode[]): VNode[] =>
    list.map((node) => {
      if (node.type === Fragment && Array.isArray(node.children)) {
        return h(Fragment, null, walk(node.children as VNode[]))
      }
      if (assigned || typeof node.type === 'symbol') {
        return node
      }
      assigned = true
      return cloneVNode(node, {
        'aria-haspopup': hasPopup,
        'aria-expanded': expanded ? 'true' : 'false',
        'aria-controls': expanded ? controls : undefined,
      })
    })

  return walk(nodes)
}

export default defineComponent({
  name: 'VfkPopover',
  inheritAttrs: false,
  props: {
    /** 打开状态，用于 v-model 双向绑定；不传时为非受控 */
    modelValue: { type: Boolean, default: undefined },
    /** 浮层方位，默认 bottom-start */
    placement: {
      type: String as PropType<PopoverPlacement>,
      default: 'bottom-start' as PopoverPlacement,
    },
    /** 浮层外观，默认 normal */
    appearance: {
      type: String as PropType<PopoverAppearance>,
      default: 'normal' as PopoverAppearance,
    },
    /** 浮层尺寸，默认 medium */
    size: { type: String as PropType<PopoverSize>, default: 'medium' as PopoverSize },
    /** 是否渲染指向触发元素的箭头，默认 false */
    withArrow: { type: Boolean, default: false },
    /** 是否允许点击触发元素切换浮层，默认 true */
    openOnClick: { type: Boolean, default: true },
    /** 悬停触发元素时打开浮层，默认 false */
    openOnHover: { type: Boolean, default: false },
    /** 悬停移出后延迟关闭时间（ms），默认 200 */
    hoverCloseDelay: { type: Number, default: DEFAULT_HOVER_CLOSE_DELAY },
    /** 点击浮层与触发元素之外的区域时关闭，默认 true */
    closeOnOutsideClick: { type: Boolean, default: true },
    /** 按 Escape 关闭浮层，默认 true */
    closeOnEscape: { type: Boolean, default: true },
    /** 浮层与触发元素的基础间距（px），默认 4 */
    offset: { type: Number, default: 4 },
    /** 将浮层挂载到 body，默认 false；开启后脱离局部主题容器 */
    teleport: { type: Boolean, default: false },
    /** 附加到浮层表面元素的类名，开启 teleport 后同样生效 */
    surfaceClass: {
      type: [String, Object, Array] as PropType<PopoverSurfaceClass>,
      default: undefined,
    },
    /** 附加到浮层表面元素的样式，不会覆盖内部定位坐标 */
    surfaceStyle: {
      type: [String, Object, Array] as PropType<StyleValue>,
      default: undefined,
    },
    /** 浮层语义角色，默认 dialog */
    role: { type: String as PropType<PopoverRole>, default: 'dialog' as PopoverRole },
    /** 浮层的无障碍名称 */
    ariaLabel: { type: String, default: undefined },
    /** 浮层内部标题元素的 id，优先级高于 ariaLabel */
    ariaLabelledby: { type: String, default: undefined },
  },
  emits: {
    'update:modelValue': (open: boolean) => typeof open === 'boolean',
    'open-change': (open: boolean, event?: Event) =>
      typeof open === 'boolean' && (event === undefined || event instanceof Event),
  },
  setup(props: VfkPopoverProps, { slots, attrs, emit, expose }) {
    const surfaceId = `vfk-popover-${useId()}`
    const rootEl = ref<HTMLDivElement | null>(null)
    const triggerEl = ref<HTMLSpanElement | null>(null)
    const surfaceEl = ref<HTMLDivElement | null>(null)
    const uncontrolledOpen = ref(false)
    const resolvedPlacement = ref<PhysicalPlacement>('bottom-start')
    const positionStyle = ref<Record<string, string>>({
      top: '0px',
      left: '0px',
      visibility: 'hidden',
    })

    /** 当前生效的打开状态：传入 modelValue 时以父级为准 */
    const currentOpen = ref(false)
    let openedByHover = false
    let hoverCloseTimer: number | undefined
    let resizeObserver: ResizeObserver | undefined
    let escapeHandle: EscapeLayerHandle | null = null
    let mutexHandle: OverlayMutexHandle | null = null
    let suppressFocusReturn = false

    function unregisterMutex() {
      mutexHandle?.unregister()
      mutexHandle = null
    }

    function syncCurrentOpen() {
      currentOpen.value = props.modelValue !== undefined ? props.modelValue : uncontrolledOpen.value
    }

    function unregisterEscapeLayer() {
      escapeHandle?.unregister()
      escapeHandle = null
    }

    function syncEscapeLayer() {
      if (!currentOpen.value || !props.closeOnEscape) {
        unregisterEscapeLayer()
        return
      }
      if (escapeHandle) {
        return
      }
      escapeHandle = registerEscapeLayer((event) => {
        if (!currentOpen.value || !props.closeOnEscape) {
          return false
        }
        event.preventDefault()
        setOpen(false, event)
        return true
      })
    }

    function setOpen(
      next: boolean,
      event?: Event,
      options?: { suppressFocusReturn?: boolean },
    ) {
      if (next === currentOpen.value) {
        return
      }
      suppressFocusReturn = !next && Boolean(options?.suppressFocusReturn)
      // 受控模式只发事件，等父级把 modelValue 写回后再切换浮层
      if (props.modelValue === undefined) {
        uncontrolledOpen.value = next
        currentOpen.value = next
      } else if (!next && suppressFocusReturn) {
        // 若受控父级阻止了本次互斥关闭，下一轮微任务复位标记，避免影响后续正常关闭的焦点归还
        void nextTick(() => {
          if (currentOpen.value) {
            suppressFocusReturn = false
          }
        })
      }
      emit('update:modelValue', next)
      emit('open-change', next, event)
    }

    function clearHoverClose() {
      if (hoverCloseTimer === undefined) {
        return
      }
      window.clearTimeout(hoverCloseTimer)
      hoverCloseTimer = undefined
    }

    function resolveHoverCloseDelay(): number {
      const value = props.hoverCloseDelay
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
        return DEFAULT_HOVER_CLOSE_DELAY
      }
      return value
    }

    function focusTrigger() {
      const container = triggerEl.value
      if (!container) {
        return
      }
      const focusable =
        container.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, fluent-text-input, fluent-button, fluent-anchor-button, fluent-compound-button, fluent-toggle-button, fluent-menu-button, fluent-link, [tabindex]:not([tabindex="-1"])',
        ) ??
        (container.firstElementChild instanceof HTMLElement ? container.firstElementChild : null)
      focusable?.focus()
    }

    function handleTriggerClick(event: MouseEvent) {
      if (!props.openOnClick) {
        return
      }
      openedByHover = false
      clearHoverClose()
      setOpen(!currentOpen.value, event)
    }

    function handleTriggerEnter() {
      if (!props.openOnHover) {
        return
      }
      clearHoverClose()
      if (currentOpen.value) {
        return
      }
      openedByHover = true
      setOpen(true)
    }

    function handleTriggerLeave() {
      if (!props.openOnHover || !openedByHover) {
        return
      }
      scheduleHoverClose()
    }

    function handleSurfaceEnter() {
      if (!props.openOnHover) {
        return
      }
      clearHoverClose()
    }

    function handleSurfaceLeave() {
      if (!props.openOnHover || !openedByHover) {
        return
      }
      scheduleHoverClose()
    }

    function handleSurfaceFocusOut(event: FocusEvent) {
      if (!props.openOnHover || !openedByHover) {
        return
      }
      const next = event.relatedTarget as Node | null
      if (next && (surfaceEl.value?.contains(next) || triggerEl.value?.contains(next))) {
        return
      }
      scheduleHoverClose()
    }

    function scheduleHoverClose() {
      clearHoverClose()
      hoverCloseTimer = window.setTimeout(() => {
        hoverCloseTimer = undefined
        if (surfaceEl.value?.contains(document.activeElement)) {
          return
        }
        openedByHover = false
        setOpen(false)
      }, resolveHoverCloseDelay())
    }

    function handleDocumentPointerDown(event: PointerEvent) {
      if (!props.closeOnOutsideClick) {
        return
      }
      const target = event.target as Node | null
      if (!target) {
        return
      }
      if (rootEl.value?.contains(target) || surfaceEl.value?.contains(target)) {
        return
      }
      setOpen(false, event)
    }

    function handleLocalKeydown(event: KeyboardEvent) {
      if (!currentOpen.value || !props.closeOnEscape || !escapeHandle?.isTop()) {
        return
      }
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        isComposingKeyEvent(event) ||
        isEscapeHandled(event)
      ) {
        return
      }
      event.preventDefault()
      event.stopPropagation()
      markEscapeHandled(event)
      setOpen(false, event)
    }

    /** 依据锚点与浮层的实际尺寸计算位置：首选方位放不下时翻转，再按视口四边收敛 */
    function updatePosition() {
      if (typeof document === 'undefined' || typeof window === 'undefined') {
        return
      }
      const anchorEl = triggerEl.value
      const surface = surfaceEl.value
      if (!anchorEl || !surface) {
        return
      }
      const anchor = resolveAnchorRect(anchorEl)
      if (!anchor) {
        return
      }
      const result = computeFloatingPosition({
        anchor,
        surfaceWidth: surface.offsetWidth,
        surfaceHeight: surface.offsetHeight,
        viewportWidth: document.documentElement.clientWidth || window.innerWidth,
        viewportHeight: document.documentElement.clientHeight || window.innerHeight,
        placement: props.placement ?? 'bottom-start',
        rtl: getComputedStyle(anchorEl).direction === 'rtl',
        offset: props.offset ?? 4,
        withArrow: Boolean(props.withArrow),
        arrowSize: ARROW_SIZE,
        viewportMargin: VIEWPORT_MARGIN,
      })

      resolvedPlacement.value = result.placement
      positionStyle.value = {
        top: `${result.top}px`,
        left: `${result.left}px`,
        visibility: 'visible',
        '--vfk-popover-arrow-x': `${result.arrowX}px`,
        '--vfk-popover-arrow-y': `${result.arrowY}px`,
      }
    }

    function attachListeners() {
      detachListeners()
      document.addEventListener('pointerdown', handleDocumentPointerDown, true)
      syncEscapeLayer()
      window.addEventListener('resize', updatePosition)
      window.addEventListener('scroll', updatePosition, true)
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => updatePosition())
        if (surfaceEl.value) {
          resizeObserver.observe(surfaceEl.value)
        }
        if (triggerEl.value) {
          resizeObserver.observe(triggerEl.value)
        }
      }
    }

    function detachListeners() {
      document.removeEventListener('pointerdown', handleDocumentPointerDown, true)
      unregisterEscapeLayer()
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
      resizeObserver?.disconnect()
      resizeObserver = undefined
    }

    watch(
      () => props.modelValue,
      () => {
        syncCurrentOpen()
      },
      { immediate: true },
    )

    watch(
      currentOpen,
      async (open, _previous, onCleanup) => {
        let cancelled = false
        onCleanup(() => {
          cancelled = true
        })
        if (!open) {
          const focusInside = surfaceEl.value?.contains(document.activeElement) ?? false
          const skipFocusReturn = suppressFocusReturn
          suppressFocusReturn = false
          openedByHover = false
          clearHoverClose()
          unregisterMutex()
          detachListeners()
          positionStyle.value = { top: '0px', left: '0px', visibility: 'hidden' }
          // 焦点原先在浮层内且非互斥关闭时归还给触发元素；受控父级未真正关闭时等下次关闭再还
          if (focusInside && !skipFocusReturn) {
            focusTrigger()
          }
          return
        }
        if (typeof document === 'undefined') {
          return
        }
        await nextTick()
        // 等待渲染期间可能已关闭或卸载，过期流程不再绑定全局监听
        if (cancelled || !currentOpen.value) {
          return
        }
        updatePosition()
        attachListeners()
        unregisterMutex()
        mutexHandle = registerOpenOverlay({
          getAnchor: () => rootEl.value,
          getSurface: () => surfaceEl.value,
          close: () => {
            setOpen(false, undefined, { suppressFocusReturn: true })
          },
        })
      },
      { immediate: true },
    )

    watch(
      () => props.closeOnEscape,
      () => {
        if (!currentOpen.value) {
          return
        }
        syncEscapeLayer()
      },
    )

    watch(
      () => [props.placement, props.offset, props.withArrow],
      () => {
        if (!currentOpen.value) {
          return
        }
        void nextTick(updatePosition)
      },
    )

    // teleport 会重建浮层节点，重新绑定监听器让 ResizeObserver 观察新节点
    watch(
      () => props.teleport,
      async (_teleport, _previous, onCleanup) => {
        let cancelled = false
        onCleanup(() => {
          cancelled = true
        })
        if (!currentOpen.value) {
          return
        }
        await nextTick()
        if (cancelled || !currentOpen.value) {
          return
        }
        attachListeners()
        updatePosition()
      },
    )

    onBeforeUnmount(() => {
      unregisterMutex()
      detachListeners()
      clearHoverClose()
    })

    expose({
      el: rootEl,
      triggerEl,
      surfaceEl,
      open: () => setOpen(true),
      close: () => setOpen(false),
      toggle: () => setOpen(!currentOpen.value),
      updatePosition,
    })

    return () => {
      const hasPopup =
        props.role === 'dialog' || props.role === 'alertdialog'
          ? 'dialog'
          : undefined
      const triggerNodes = injectTriggerA11y(
        slots.default?.() ?? [],
        hasPopup,
        currentOpen.value,
        surfaceId,
      )

      const surface = currentOpen.value
        ? h(
            'div',
            {
              ref: surfaceEl,
              id: surfaceId,
              role: props.role,
              'aria-label': props.ariaLabel,
              'aria-labelledby': props.ariaLabelledby,
              class: [
                'vfk-popover__surface',
                `vfk-popover__surface--${props.appearance}`,
                `vfk-popover__surface--${props.size}`,
                props.surfaceClass,
              ],
              'data-placement': resolvedPlacement.value,
              style: [props.surfaceStyle, positionStyle.value],
              onKeydown: handleLocalKeydown,
              onMouseenter: handleSurfaceEnter,
              onMouseleave: handleSurfaceLeave,
              onFocusout: handleSurfaceFocusOut,
            },
            [
              props.withArrow
                ? h('span', { class: 'vfk-popover__arrow', 'aria-hidden': 'true' })
                : null,
              h(
                'div',
                { class: 'vfk-popover__content' },
                slots.content?.({ close: () => setOpen(false) }),
              ),
            ],
          )
        : null

      const surfaceNode = surface
        ? props.teleport
          ? h(Teleport, { to: 'body' }, [surface])
          : surface
        : null

      return h(
        'div',
        mergeProps(attrs, {
          ref: rootEl,
          class: 'vfk-popover',
          onKeydown: handleLocalKeydown,
        }),
        [
          h(
            'span',
            {
              ref: triggerEl,
              class: 'vfk-popover__trigger',
              onClick: handleTriggerClick,
              onMouseenter: handleTriggerEnter,
              onMouseleave: handleTriggerLeave,
            },
            triggerNodes,
          ),
          surfaceNode,
        ],
      )
    }
  },
})
</script>
