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
  type VNode,
} from 'vue'
import {
  isComposingKeyEvent,
  isEscapeHandled,
  markEscapeHandled,
  registerEscapeLayer,
  type EscapeLayerHandle,
} from '../../utils/escape-stack'
import { registerOpenOverlay, type OverlayMutexHandle } from '../../utils/overlay-mutex'
import type {
  PopoverAppearance,
  PopoverPlacement,
  PopoverRole,
  PopoverSize,
  VfkPopoverProps,
} from './types'

/** 浮层与视口四边的留白（px） */
const VIEWPORT_MARGIN = 8
/** 箭头旋转方块的边长（px），同时作为开启箭头时额外预留的间距 */
const ARROW_SIZE = 8
/** 悬停移出后延迟关闭的时间（ms），方便指针从触发元素移入浮层 */
const HOVER_CLOSE_DELAY = 200

type PhysicalSide = 'top' | 'bottom' | 'left' | 'right'
type CrossAlign = 'start' | 'center' | 'end'
/** 定位结果使用物理方向，公开的 start / end 已解析成 left / right */
type PhysicalPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'right'

interface ResolvedPlacement {
  side: PhysicalSide
  align: CrossAlign
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min
  return Math.min(Math.max(value, min), max)
}

/** 把公开方位映射到物理方向；start / end 按触发元素所在书写方向解析 */
function resolvePlacement(placement: PopoverPlacement, rtl: boolean): ResolvedPlacement {
  switch (placement) {
    case 'top':
      return { side: 'top', align: 'center' }
    case 'top-start':
      return { side: 'top', align: 'start' }
    case 'top-end':
      return { side: 'top', align: 'end' }
    case 'bottom':
      return { side: 'bottom', align: 'center' }
    case 'bottom-start':
      return { side: 'bottom', align: 'start' }
    case 'bottom-end':
      return { side: 'bottom', align: 'end' }
    case 'start':
      return { side: rtl ? 'right' : 'left', align: 'center' }
    case 'end':
      return { side: rtl ? 'left' : 'right', align: 'center' }
  }
}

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
    /** 悬停触发元素时打开浮层，默认 false */
    openOnHover: { type: Boolean, default: false },
    /** 点击浮层与触发元素之外的区域时关闭，默认 true */
    closeOnOutsideClick: { type: Boolean, default: true },
    /** 按 Escape 关闭浮层，默认 true */
    closeOnEscape: { type: Boolean, default: true },
    /** 浮层与触发元素的基础间距（px），默认 4 */
    offset: { type: Number, default: 4 },
    /** 将浮层挂载到 body，默认 false；开启后脱离局部主题容器 */
    teleport: { type: Boolean, default: false },
    /** 浮层语义角色，默认 dialog */
    role: { type: String as PropType<PopoverRole>, default: 'dialog' as PopoverRole },
    /** 浮层的无障碍名称 */
    ariaLabel: { type: String, default: undefined },
    /** 浮层内部标题元素的 id，优先级高于 ariaLabel */
    ariaLabelledby: { type: String, default: undefined },
  },
  emits: {
    'update:modelValue': (open: boolean) => typeof open === 'boolean',
    'open-change': (open: boolean, event?: Event) => typeof open === 'boolean' && (event === undefined || event instanceof Event),
  },
  setup(props: VfkPopoverProps, { slots, attrs, emit, expose }) {
    const surfaceId = `vfk-popover-${useId()}`
    const rootEl = ref<HTMLDivElement | null>(null)
    const triggerEl = ref<HTMLSpanElement | null>(null)
    const surfaceEl = ref<HTMLDivElement | null>(null)
    const uncontrolledOpen = ref(false)
    const resolvedPlacement = ref<PhysicalPlacement>('bottom-start')
    const surfaceStyle = ref<Record<string, string>>({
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
      if (escapeHandle) return
      escapeHandle = registerEscapeLayer((event) => {
        if (!currentOpen.value || !props.closeOnEscape) return false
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
      if (next === currentOpen.value) return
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
      if (hoverCloseTimer === undefined) return
      window.clearTimeout(hoverCloseTimer)
      hoverCloseTimer = undefined
    }

    function focusTrigger() {
      const container = triggerEl.value
      if (!container) return
      const focusable =
        container.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, fluent-text-input, fluent-button, fluent-anchor-button, fluent-compound-button, fluent-toggle-button, fluent-menu-button, fluent-link, [tabindex]:not([tabindex="-1"])',
        ) ??
        (container.firstElementChild instanceof HTMLElement ? container.firstElementChild : null)
      focusable?.focus()
    }

    function handleTriggerClick(event: MouseEvent) {
      openedByHover = false
      clearHoverClose()
      setOpen(!currentOpen.value, event)
    }

    function handleTriggerEnter() {
      if (!props.openOnHover) return
      clearHoverClose()
      if (currentOpen.value) return
      openedByHover = true
      setOpen(true)
    }

    function handleTriggerLeave() {
      if (!props.openOnHover || !openedByHover) return
      scheduleHoverClose()
    }

    function handleSurfaceEnter() {
      if (!props.openOnHover) return
      clearHoverClose()
    }

    function handleSurfaceLeave() {
      if (!props.openOnHover || !openedByHover) return
      scheduleHoverClose()
    }

    function handleSurfaceFocusOut(event: FocusEvent) {
      if (!props.openOnHover || !openedByHover) return
      const next = event.relatedTarget as Node | null
      if (next && (surfaceEl.value?.contains(next) || triggerEl.value?.contains(next))) return
      scheduleHoverClose()
    }

    function scheduleHoverClose() {
      clearHoverClose()
      hoverCloseTimer = window.setTimeout(() => {
        hoverCloseTimer = undefined
        if (surfaceEl.value?.contains(document.activeElement)) return
        openedByHover = false
        setOpen(false)
      }, HOVER_CLOSE_DELAY)
    }

    function handleDocumentPointerDown(event: PointerEvent) {
      if (!props.closeOnOutsideClick) return
      const target = event.target as Node | null
      if (!target) return
      if (rootEl.value?.contains(target) || surfaceEl.value?.contains(target)) return
      setOpen(false, event)
    }

    function handleLocalKeydown(event: KeyboardEvent) {
      if (!currentOpen.value || !props.closeOnEscape || !escapeHandle?.isTop()) return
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
      if (typeof document === 'undefined') return
      const anchorEl = triggerEl.value
      const surface = surfaceEl.value
      if (!anchorEl || !surface) return

      const anchor = anchorEl.getBoundingClientRect()
      const width = surface.offsetWidth
      const height = surface.offsetHeight
      const viewportWidth = document.documentElement.clientWidth || window.innerWidth
      const viewportHeight = document.documentElement.clientHeight || window.innerHeight
      const gap = Math.max(0, props.offset ?? 0) + (props.withArrow ? ARROW_SIZE : 0)
      const rtl = getComputedStyle(anchorEl).direction === 'rtl'
      const { side, align } = resolvePlacement(props.placement ?? 'bottom-start', rtl)

      let left: number
      let top: number

      if (side === 'top' || side === 'bottom') {
        const fitsTop = anchor.top - gap - height >= VIEWPORT_MARGIN
        const fitsBottom = anchor.bottom + gap + height <= viewportHeight - VIEWPORT_MARGIN
        const flip = side === 'top' ? !fitsTop && fitsBottom : !fitsBottom && fitsTop
        const physicalSide: PhysicalSide = flip ? (side === 'top' ? 'bottom' : 'top') : side

        top =
          physicalSide === 'top'
            ? anchor.top - gap - height
            : anchor.bottom + gap

        if (align === 'start') {
          left = rtl ? anchor.right - width : anchor.left
        } else if (align === 'end') {
          left = rtl ? anchor.left : anchor.right - width
        } else {
          left = anchor.left + anchor.width / 2 - width / 2
        }

        resolvedPlacement.value =
          align === 'center'
            ? (physicalSide as PhysicalPlacement)
            : (`${physicalSide}-${align}` as PhysicalPlacement)
      } else {
        const fitsLeft = anchor.left - gap - width >= VIEWPORT_MARGIN
        const fitsRight = anchor.right + gap + width <= viewportWidth - VIEWPORT_MARGIN
        const flip = side === 'left' ? !fitsLeft && fitsRight : !fitsRight && fitsLeft
        const physicalSide: PhysicalSide = flip ? (side === 'left' ? 'right' : 'left') : side

        left =
          physicalSide === 'left'
            ? anchor.left - gap - width
            : anchor.right + gap
        top = anchor.top + anchor.height / 2 - height / 2
        resolvedPlacement.value = physicalSide
      }

      left = clamp(left, VIEWPORT_MARGIN, viewportWidth - width - VIEWPORT_MARGIN)
      top = clamp(top, VIEWPORT_MARGIN, viewportHeight - height - VIEWPORT_MARGIN)

      const arrowX = clamp(anchor.left + anchor.width / 2 - left, ARROW_SIZE, Math.max(ARROW_SIZE, width - ARROW_SIZE))
      const arrowY = clamp(anchor.top + anchor.height / 2 - top, ARROW_SIZE, Math.max(ARROW_SIZE, height - ARROW_SIZE))

      surfaceStyle.value = {
        top: `${Math.round(top)}px`,
        left: `${Math.round(left)}px`,
        visibility: 'visible',
        '--vfk-popover-arrow-x': `${Math.round(arrowX)}px`,
        '--vfk-popover-arrow-y': `${Math.round(arrowY)}px`,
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
        if (surfaceEl.value) resizeObserver.observe(surfaceEl.value)
        if (triggerEl.value) resizeObserver.observe(triggerEl.value)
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
          surfaceStyle.value = { top: '0px', left: '0px', visibility: 'hidden' }
          // 焦点原先在浮层内且非互斥关闭时归还给触发元素；受控父级未真正关闭时等下次关闭再还
          if (focusInside && !skipFocusReturn) focusTrigger()
          return
        }
        if (typeof document === 'undefined') return
        await nextTick()
        // 等待渲染期间可能已关闭或卸载，过期流程不再绑定全局监听
        if (cancelled || !currentOpen.value) return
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
        if (!currentOpen.value) return
        syncEscapeLayer()
      },
    )

    watch(
      () => [props.placement, props.offset, props.withArrow],
      () => {
        if (!currentOpen.value) return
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
        if (!currentOpen.value) return
        await nextTick()
        if (cancelled || !currentOpen.value) return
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
              ],
              'data-placement': resolvedPlacement.value,
              style: surfaceStyle.value,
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
