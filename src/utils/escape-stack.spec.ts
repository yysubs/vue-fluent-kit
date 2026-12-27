import { describe, expect, it, vi } from 'vitest'
import {
  isComposingKeyEvent,
  isEscapeHandled,
  markEscapeHandled,
  matchesPopoverOpen,
  registerEscapeLayer,
} from './escape-stack'

describe('escape-stack', () => {
  it('按后开先关顺序响应 Escape，并在消费后阻止穿透外层 document 监听', () => {
    const outerModalListener = vi.fn()
    document.addEventListener('keydown', outerModalListener)

    const order: string[] = []
    const first = registerEscapeLayer((event) => {
      order.push('first')
      event.preventDefault()
      first.unregister()
      return true
    })
    const second = registerEscapeLayer((event) => {
      order.push('second')
      event.preventDefault()
      second.unregister()
      return true
    })

    expect(first.isTop()).toBe(false)
    expect(second.isTop()).toBe(true)

    const e1 = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    document.body.dispatchEvent(e1)
    expect(order).toEqual(['second'])
    expect(e1.defaultPrevented).toBe(true)
    expect(outerModalListener).not.toHaveBeenCalled()

    const e2 = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    document.body.dispatchEvent(e2)
    expect(order).toEqual(['second', 'first'])
    expect(e2.defaultPrevented).toBe(true)
    expect(outerModalListener).not.toHaveBeenCalled()

    // 栈空后恢复冒泡到外层 document 监听
    const e3 = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    document.body.dispatchEvent(e3)
    expect(outerModalListener).toHaveBeenCalledTimes(1)

    document.removeEventListener('keydown', outerModalListener)
  })

  it('栈顶返回 false 时放行给下一层处理', () => {
    const lowerHandler = vi.fn(() => true)
    const lower = registerEscapeLayer(lowerHandler)
    const upper = registerEscapeLayer(() => false)

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    )
    expect(lowerHandler).toHaveBeenCalledTimes(1)

    upper.unregister()
    lower.unregister()
  })

  it('忽略输入法组合态、已 preventDefault 与已标记消费的事件', () => {
    const handler = vi.fn(() => true)
    const layer = registerEscapeLayer(handler)

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
        isComposing: true,
      }),
    )
    const key229 = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    })
    Object.defineProperty(key229, 'keyCode', { value: 229 })
    document.body.dispatchEvent(key229)

    const prevented = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    })
    prevented.preventDefault()
    document.body.dispatchEvent(prevented)

    const handled = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    })
    markEscapeHandled(handled)
    expect(isEscapeHandled(handled)).toBe(true)
    document.body.dispatchEvent(handled)

    expect(handler).not.toHaveBeenCalled()
    expect(isComposingKeyEvent(key229)).toBe(true)
    expect(isComposingKeyEvent(handled, true)).toBe(true)

    layer.unregister()
  })

  it('matchesPopoverOpen 在环境不支持伪类时安全返回 null', () => {
    expect(matchesPopoverOpen(null)).toBeNull()
    const el = document.createElement('div')
    const result = matchesPopoverOpen(el)
    expect(result === null || typeof result === 'boolean').toBe(true)
  })
})
