import { describe, expect, it } from 'vitest'
import { computeFloatingPosition, resolveAnchorRect } from './floating-position'

describe('floating-position', () => {
  it('解析 DOM 元素、矩形对象与坐标点，并拒绝已断连元素和非法值', () => {
    const detached = document.createElement('button')
    expect(resolveAnchorRect(detached)).toBeNull()

    const attached = document.createElement('button')
    attached.getBoundingClientRect = () =>
      ({
        left: 10,
        top: 20,
        width: 80,
        height: 32,
        right: 90,
        bottom: 52,
        x: 10,
        y: 20,
        toJSON: () => ({}),
      }) as DOMRect
    document.body.appendChild(attached)
    try {
      expect(resolveAnchorRect(attached)).toEqual({
        left: 10,
        top: 20,
        width: 80,
        height: 32,
        right: 90,
        bottom: 52,
      })
    } finally {
      attached.remove()
    }

    expect(resolveAnchorRect({ left: 10, top: 20, width: 40, height: 10 })).toEqual({
      left: 10,
      top: 20,
      width: 40,
      height: 10,
      right: 50,
      bottom: 30,
    })

    expect(resolveAnchorRect({ x: 120, y: 240 })).toEqual({
      left: 120,
      top: 240,
      width: 0,
      height: 0,
      right: 120,
      bottom: 240,
    })

    expect(resolveAnchorRect({ x: Number.NaN, y: 20 })).toBeNull()
    expect(resolveAnchorRect({ left: 0, top: 0, width: -1, height: 10 })).toBeNull()
    expect(resolveAnchorRect(null)).toBeNull()
  })

  it('空间不足时翻转方向，并在 RTL 下交换 start / end 与对齐边', () => {
    const topEdge = { left: 100, top: 10, width: 80, height: 30, right: 180, bottom: 40 }
    const flipped = computeFloatingPosition({
      anchor: topEdge,
      surfaceWidth: 120,
      surfaceHeight: 60,
      viewportWidth: 800,
      viewportHeight: 600,
      placement: 'top-start',
      offset: 4,
      withArrow: true,
    })
    expect(flipped.placement).toBe('bottom-start')
    expect(flipped.top).toBe(52)
    expect(flipped.left).toBe(100)

    const rtlStart = computeFloatingPosition({
      anchor: { left: 200, top: 200, width: 80, height: 30, right: 280, bottom: 230 },
      surfaceWidth: 120,
      surfaceHeight: 50,
      viewportWidth: 800,
      viewportHeight: 600,
      placement: 'start',
      rtl: true,
      offset: 4,
      withArrow: false,
    })
    expect(rtlStart.placement).toBe('right')
    expect(rtlStart.left).toBe(284)

    const rtlBottomStart = computeFloatingPosition({
      anchor: { left: 200, top: 200, width: 80, height: 30, right: 280, bottom: 230 },
      surfaceWidth: 120,
      surfaceHeight: 50,
      viewportWidth: 800,
      viewportHeight: 600,
      placement: 'bottom-start',
      rtl: true,
      offset: 4,
      withArrow: false,
    })
    expect(rtlBottomStart.left).toBe(160)
  })

  it('拦截 NaN / Infinity / 负偏移并把浮层与箭头收敛在视口范围内', () => {
    const result = computeFloatingPosition({
      anchor: { left: 2, top: 2, width: 20, height: 20, right: 22, bottom: 22 },
      surfaceWidth: 200,
      surfaceHeight: 80,
      viewportWidth: 300,
      viewportHeight: 200,
      placement: 'bottom-end',
      offset: Number.NaN,
      withArrow: true,
      arrowSize: Number.POSITIVE_INFINITY,
      viewportMargin: -10,
    })
    expect(Number.isFinite(result.left)).toBe(true)
    expect(Number.isFinite(result.top)).toBe(true)
    expect(result.left).toBeGreaterThanOrEqual(0)
    expect(result.arrowX).toBeGreaterThanOrEqual(8)
    expect(result.arrowX).toBeLessThanOrEqual(192)
  })
})
