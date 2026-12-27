export interface EscapeLayerHandle {
  /** 当前层是否位于 Escape 栈顶 */
  isTop: () => boolean
  /** 注销当前层；栈空时自动移除文档级监听 */
  unregister: () => void
}

interface EscapeLayerEntry {
  onEscape: (event: KeyboardEvent) => boolean | void
}

const escapeStack: EscapeLayerEntry[] = []
const handledEvents = new WeakSet<KeyboardEvent>()
let listenersAttached = false

/** 判断键盘事件是否处于输入法组合输入态 */
export function isComposingKeyEvent(event: KeyboardEvent, composing = false): boolean {
  return composing || event.isComposing || event.keyCode === 229
}

/** 查询元素是否处于原生 popover 打开态；环境不支持 Popover API 或 :popover-open 时返回 null */
export function matchesPopoverOpen(el: Element | null | undefined): boolean | null {
  if (!el || typeof (el as HTMLElement).showPopover !== 'function') return null
  try {
    return el.matches(':popover-open')
  } catch {
    return null
  }
}

/** 标记 Escape 事件已被当前库内浮层或弹窗消费 */
export function markEscapeHandled(event: KeyboardEvent): void {
  handledEvents.add(event)
}

/** 判断 Escape 事件是否已被当前库内浮层或弹窗消费 */
export function isEscapeHandled(event: KeyboardEvent): boolean {
  return handledEvents.has(event)
}

function dispatchEscape(event: KeyboardEvent, fromDocumentTarget: boolean): void {
  if (
    event.key !== 'Escape' ||
    event.defaultPrevented ||
    isComposingKeyEvent(event) ||
    isEscapeHandled(event)
  ) {
    return
  }

  // 从栈顶向栈底遍历快照，允许已失活但尚未出栈的层返回 false 放行给下一层
  const snapshot = escapeStack.slice().reverse()
  for (const entry of snapshot) {
    if (!escapeStack.includes(entry)) continue
    const handled = entry.onEscape(event)
    if (handled === false) continue
    markEscapeHandled(event)
    if (fromDocumentTarget) {
      event.stopImmediatePropagation()
    } else {
      event.stopPropagation()
    }
    break
  }
}

function handleRootKeydown(event: KeyboardEvent): void {
  dispatchEscape(event, false)
}

function handleDocumentCaptureKeydown(event: KeyboardEvent): void {
  // 仅兜住直接向 document 派发的事件，不抢在真实元素目标的子控件前拦截
  if (event.target !== document) return
  dispatchEscape(event, true)
}

function attachListeners(): void {
  if (listenersAttached || typeof document === 'undefined') return
  listenersAttached = true
  document.documentElement.addEventListener('keydown', handleRootKeydown)
  document.addEventListener('keydown', handleDocumentCaptureKeydown, true)
}

function detachListeners(): void {
  if (!listenersAttached || typeof document === 'undefined') return
  listenersAttached = false
  document.documentElement.removeEventListener('keydown', handleRootKeydown)
  document.removeEventListener('keydown', handleDocumentCaptureKeydown, true)
}

/**
 * 将浮层或弹窗注册到共享 Escape 栈，按后开先关顺序响应 Escape。
 * @param onEscape 返回 false 表示本层未消费，继续尝试下一层；其他返回值视为已消费
 */
export function registerEscapeLayer(
  onEscape: (event: KeyboardEvent) => boolean | void,
): EscapeLayerHandle {
  const entry: EscapeLayerEntry = { onEscape }
  escapeStack.push(entry)
  attachListeners()

  let active = true
  return {
    isTop: () => active && escapeStack[escapeStack.length - 1] === entry,
    unregister: () => {
      if (!active) return
      active = false
      const idx = escapeStack.lastIndexOf(entry)
      if (idx >= 0) {
        escapeStack.splice(idx, 1)
      }
      if (escapeStack.length === 0) {
        detachListeners()
      }
    },
  }
}
