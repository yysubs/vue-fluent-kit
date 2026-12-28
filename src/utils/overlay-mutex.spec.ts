import { afterEach, describe, expect, it, vi } from 'vitest'
import { registerOpenOverlay, type OverlayMutexHandle } from './overlay-mutex'

const handles: OverlayMutexHandle[] = []

function makeNode(tag = 'div'): HTMLElement {
  const el = document.createElement(tag)
  document.body.appendChild(el)
  return el
}

afterEach(() => {
  while (handles.length > 0) {
    handles.pop()?.unregister()
  }
  document.body.replaceChildren()
})

describe('overlay-mutex', () => {
  it('同级浮层打开时自动关闭已打开的非祖先浮层', () => {
    const anchorA = makeNode()
    const surfaceA = makeNode()
    const anchorB = makeNode()
    const surfaceB = makeNode()
    const closeA = vi.fn()
    const closeB = vi.fn()

    const handleA = registerOpenOverlay({
      getAnchor: () => anchorA,
      getSurface: () => surfaceA,
      close: closeA,
    })
    handles.push(handleA)

    const handleB = registerOpenOverlay({
      getAnchor: () => anchorB,
      getSurface: () => surfaceB,
      close: closeB,
    })
    handles.push(handleB)

    expect(closeA).toHaveBeenCalledTimes(1)
    expect(closeB).not.toHaveBeenCalled()
  })

  it('嵌套在祖先表面（含 teleport）内的子浮层打开时不关闭祖先，打开外部浮层时同时关闭两者', () => {
    const outerAnchor = makeNode()
    const outerSurface = makeNode()
    const innerAnchor = document.createElement('div')
    outerSurface.appendChild(innerAnchor)
    // 模拟 teleport 到 body 的子浮层表面
    const innerSurface = makeNode()

    const closeOuter = vi.fn()
    const closeInner = vi.fn()

    handles.push(
      registerOpenOverlay({
        getAnchor: () => outerAnchor,
        getSurface: () => outerSurface,
        close: closeOuter,
      }),
    )

    handles.push(
      registerOpenOverlay({
        getAnchor: () => innerAnchor,
        getSurface: () => innerSurface,
        close: closeInner,
      }),
    )

    expect(closeOuter).not.toHaveBeenCalled()
    expect(closeInner).not.toHaveBeenCalled()

    // 打开第三层嵌套在 innerSurface 内的浮层，outer 和 inner 都不应被关闭
    const order: string[] = []
    closeOuter.mockImplementation(() => order.push('outer'))
    closeInner.mockImplementation(() => order.push('inner'))
    const deepAnchor = document.createElement('div')
    innerSurface.appendChild(deepAnchor)
    const deepSurface = makeNode()
    const closeDeep = vi.fn(() => order.push('deep'))

    handles.push(
      registerOpenOverlay({
        getAnchor: () => deepAnchor,
        getSurface: () => deepSurface,
        close: closeDeep,
      }),
    )

    expect(closeOuter).not.toHaveBeenCalled()
    expect(closeInner).not.toHaveBeenCalled()

    // 打开外部同级浮层，三个嵌套浮层按后开先关顺序依次关闭
    const otherAnchor = makeNode()
    const otherSurface = makeNode()
    const closeOther = vi.fn()
    handles.push(
      registerOpenOverlay({
        getAnchor: () => otherAnchor,
        getSurface: () => otherSurface,
        close: closeOther,
      }),
    )
    expect(closeDeep).toHaveBeenCalledTimes(1)
    expect(closeInner).toHaveBeenCalledTimes(1)
    expect(closeOuter).toHaveBeenCalledTimes(1)
    expect(closeOther).not.toHaveBeenCalled()
    expect(order).toEqual(['deep', 'inner', 'outer'])
  })

  it('注销后的浮层不再被后续打开的浮层触发 close', () => {
    const anchorA = makeNode()
    const surfaceA = makeNode()
    const anchorB = makeNode()
    const surfaceB = makeNode()
    const closeA = vi.fn()
    const closeB = vi.fn()

    const handleA = registerOpenOverlay({
      getAnchor: () => anchorA,
      getSurface: () => surfaceA,
      close: closeA,
    })
    handleA.unregister()
    handleA.unregister()

    handles.push(
      registerOpenOverlay({
        getAnchor: () => anchorB,
        getSurface: () => surfaceB,
        close: closeB,
      }),
    )

    expect(closeA).not.toHaveBeenCalled()
    expect(closeB).not.toHaveBeenCalled()
  })

  it('重入调用 close 时不会导致死循环', () => {
    const anchorA = makeNode()
    const surfaceA = makeNode()
    const anchorB = makeNode()
    const surfaceB = makeNode()

    let handleA: OverlayMutexHandle | null = null
    const closeA = vi.fn(() => {
      handleA?.unregister()
    })

    handleA = registerOpenOverlay({
      getAnchor: () => anchorA,
      getSurface: () => surfaceA,
      close: closeA,
    })
    handles.push(handleA)

    handles.push(
      registerOpenOverlay({
        getAnchor: () => anchorB,
        getSurface: () => surfaceB,
        close: vi.fn(),
      }),
    )

    expect(closeA).toHaveBeenCalledTimes(1)
  })
})
