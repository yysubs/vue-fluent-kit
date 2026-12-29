/** 浮层方位：上下与内联起止方向，-start / -end 表示与锚点的对齐侧 */
export type FloatingPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'start'
  | 'end'

/** 解析后的物理方位 */
export type PhysicalPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'right'

/** 视口坐标系中的矩形区域 */
export interface AnchorRect {
  /** 左边界坐标（px） */
  left: number
  /** 上边界坐标（px） */
  top: number
  /** 宽度（px） */
  width: number
  /** 高度（px） */
  height: number
  /** 右边界坐标（px），未指定时由 left + width 推导 */
  right: number
  /** 下边界坐标（px），未指定时由 top + height 推导 */
  bottom: number
}

/** 视口坐标系中的锚点坐标 */
export interface FloatingPoint {
  /** 水平坐标（px） */
  x: number
  /** 垂直坐标（px） */
  y: number
}

/** 可选锚点矩形输入（允许省略 right / bottom） */
export type AnchorRectInput = Pick<AnchorRect, 'left' | 'top' | 'width' | 'height'> &
  Partial<Pick<AnchorRect, 'right' | 'bottom'>>

/** 浮层支持的外部锚点类型 */
export type FloatingAnchor = Element | AnchorRectInput | FloatingPoint

/** 浮层定位计算输入 */
export interface FloatingPositionInput {
  /** 锚点矩形 */
  anchor: AnchorRect
  /** 浮层宽度（px） */
  surfaceWidth: number
  /** 浮层高度（px） */
  surfaceHeight: number
  /** 视口宽度（px） */
  viewportWidth: number
  /** 视口高度（px） */
  viewportHeight: number
  /** 首选方位 */
  placement: FloatingPlacement
  /** 是否处于 RTL 书写方向 */
  rtl?: boolean
  /** 基础间距（px），默认 4 */
  offset?: number
  /** 是否预留箭头空间 */
  withArrow?: boolean
  /** 箭头边长与额外预留间距（px），默认 8 */
  arrowSize?: number
  /** 与视口四边的最小留白（px），默认 8 */
  viewportMargin?: number
}

/** 浮层定位计算结果 */
export interface FloatingPositionResult {
  /** 浮层左坐标（px） */
  left: number
  /** 浮层上坐标（px） */
  top: number
  /** 翻转后的实际物理方位 */
  placement: PhysicalPlacement
  /** 水平箭头偏移（px） */
  arrowX: number
  /** 垂直箭头偏移（px） */
  arrowY: number
}

type PhysicalSide = 'top' | 'bottom' | 'left' | 'right'
type CrossAlign = 'start' | 'center' | 'end'

const DEFAULT_VIEWPORT_MARGIN = 8
const DEFAULT_ARROW_SIZE = 8
const DEFAULT_OFFSET = 4

function clamp(value: number, min: number, max: number): number {
  if (max < min) {
    return min
  }
  return Math.min(Math.max(value, min), max)
}

function finiteOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function nonNegativeFinite(value: number | undefined, fallback: number): number {
  return Math.max(0, finiteOr(value, fallback))
}

function resolvePlacement(placement: FloatingPlacement, rtl: boolean): {
  side: PhysicalSide
  align: CrossAlign
} {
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

/** 将 DOM 元素、矩形或坐标点解析为合法的视口矩形；无效或已断连元素返回 null */
export function resolveAnchorRect(anchor: FloatingAnchor | null | undefined): AnchorRect | null {
  if (!anchor || typeof anchor !== 'object') {
    return null
  }
  if (typeof Element !== 'undefined' && anchor instanceof Element) {
    if (!anchor.isConnected) {
      return null
    }
    const rect = anchor.getBoundingClientRect()
    if (
      !Number.isFinite(rect.left) ||
      !Number.isFinite(rect.top) ||
      !Number.isFinite(rect.width) ||
      !Number.isFinite(rect.height)
    ) {
      return null
    }
    return {
      left: rect.left,
      top: rect.top,
      width: Math.max(0, rect.width),
      height: Math.max(0, rect.height),
      right: Number.isFinite(rect.right) ? rect.right : rect.left + Math.max(0, rect.width),
      bottom: Number.isFinite(rect.bottom) ? rect.bottom : rect.top + Math.max(0, rect.height),
    }
  }
  if ('x' in anchor && 'y' in anchor) {
    if (!Number.isFinite(anchor.x) || !Number.isFinite(anchor.y)) {
      return null
    }
    return {
      left: anchor.x,
      top: anchor.y,
      width: 0,
      height: 0,
      right: anchor.x,
      bottom: anchor.y,
    }
  }
  if (
    'left' in anchor &&
    'top' in anchor &&
    'width' in anchor &&
    'height' in anchor
  ) {
    if (
      !Number.isFinite(anchor.left) ||
      !Number.isFinite(anchor.top) ||
      !Number.isFinite(anchor.width) ||
      !Number.isFinite(anchor.height) ||
      anchor.width < 0 ||
      anchor.height < 0
    ) {
      return null
    }
    const right =
      typeof anchor.right === 'number' && Number.isFinite(anchor.right)
        ? anchor.right
        : anchor.left + anchor.width
    const bottom =
      typeof anchor.bottom === 'number' && Number.isFinite(anchor.bottom)
        ? anchor.bottom
        : anchor.top + anchor.height
    return {
      left: anchor.left,
      top: anchor.top,
      width: anchor.width,
      height: anchor.height,
      right,
      bottom,
    }
  }
  return null
}

/** 计算浮层在视口内的定位坐标、翻转后的物理方位与箭头偏移 */
export function computeFloatingPosition(input: FloatingPositionInput): FloatingPositionResult {
  const rtl = Boolean(input.rtl)
  const margin = nonNegativeFinite(input.viewportMargin, DEFAULT_VIEWPORT_MARGIN)
  const arrowSize = nonNegativeFinite(input.arrowSize, DEFAULT_ARROW_SIZE)
  const offset = nonNegativeFinite(input.offset, DEFAULT_OFFSET)
  const width = nonNegativeFinite(input.surfaceWidth, 0)
  const height = nonNegativeFinite(input.surfaceHeight, 0)
  const viewportWidth = nonNegativeFinite(input.viewportWidth, 0)
  const viewportHeight = nonNegativeFinite(input.viewportHeight, 0)
  const gap = offset + (input.withArrow ? arrowSize : 0)
  const { anchor } = input
  const { side, align } = resolvePlacement(input.placement, rtl)

  let left: number
  let top: number
  let resolvedPlacement: PhysicalPlacement

  if (side === 'top' || side === 'bottom') {
    const fitsTop = anchor.top - gap - height >= margin
    const fitsBottom = anchor.bottom + gap + height <= viewportHeight - margin
    const flip = side === 'top' ? !fitsTop && fitsBottom : !fitsBottom && fitsTop
    const physicalSide: PhysicalSide = flip ? (side === 'top' ? 'bottom' : 'top') : side

    top = physicalSide === 'top' ? anchor.top - gap - height : anchor.bottom + gap

    if (align === 'start') {
      left = rtl ? anchor.right - width : anchor.left
    } else if (align === 'end') {
      left = rtl ? anchor.left : anchor.right - width
    } else {
      left = anchor.left + anchor.width / 2 - width / 2
    }

    resolvedPlacement =
      align === 'center'
        ? (physicalSide as PhysicalPlacement)
        : (`${physicalSide}-${align}` as PhysicalPlacement)
  } else {
    const fitsLeft = anchor.left - gap - width >= margin
    const fitsRight = anchor.right + gap + width <= viewportWidth - margin
    const flip = side === 'left' ? !fitsLeft && fitsRight : !fitsRight && fitsLeft
    const physicalSide: PhysicalSide = flip ? (side === 'left' ? 'right' : 'left') : side

    left = physicalSide === 'left' ? anchor.left - gap - width : anchor.right + gap
    top = anchor.top + anchor.height / 2 - height / 2
    resolvedPlacement = physicalSide
  }

  left = clamp(left, margin, viewportWidth - width - margin)
  top = clamp(top, margin, viewportHeight - height - margin)

  const arrowX = clamp(
    anchor.left + anchor.width / 2 - left,
    arrowSize,
    Math.max(arrowSize, width - arrowSize),
  )
  const arrowY = clamp(
    anchor.top + anchor.height / 2 - top,
    arrowSize,
    Math.max(arrowSize, height - arrowSize),
  )

  return {
    left: Math.round(left),
    top: Math.round(top),
    placement: resolvedPlacement,
    arrowX: Math.round(arrowX),
    arrowY: Math.round(arrowY),
  }
}
