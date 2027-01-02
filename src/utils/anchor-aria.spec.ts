import { describe, expect, it, vi } from 'vitest'
import { ANCHOR_CONTROL_ARIA_MAP, mapAnchorControlAriaAttrs } from './anchor-aria'

describe('mapAnchorControlAriaAttrs', () => {
  it('将全部 17 个标准 aria-* 属性映射为 control-aria-* 并从宿主属性移除原键', () => {
    const entries = Object.entries(ANCHOR_CONTROL_ARIA_MAP)
    expect(entries).toHaveLength(17)

    const attrs: Record<string, unknown> = {}
    for (const [ariaKey] of entries) {
      attrs[ariaKey] = `value-${ariaKey}`
    }

    const mapped = mapAnchorControlAriaAttrs(attrs)
    for (const [ariaKey, controlKey] of entries) {
      expect(mapped).not.toHaveProperty(ariaKey)
      expect(mapped[controlKey]).toBe(`value-${ariaKey}`)
    }
  })

  it('显式传入 control-aria-* 时在任意键顺序下均优先保留显式值并移除原 aria-*', () => {
    const first = mapAnchorControlAriaAttrs({
      'aria-label': 'A',
      'control-aria-label': 'B',
    })
    expect(first).toEqual({ 'control-aria-label': 'B' })

    const second = mapAnchorControlAriaAttrs({
      'control-aria-label': 'B',
      'aria-label': 'A',
    })
    expect(second).toEqual({ 'control-aria-label': 'B' })
  })

  it('显式传入空字符串 control-aria-label 时保留空字符串覆盖 aria-label', () => {
    const mapped = mapAnchorControlAriaAttrs({
      'aria-label': 'A',
      'control-aria-label': '',
    })
    expect(mapped).toEqual({ 'control-aria-label': '' })
  })

  it('显式 control-aria-label 为 undefined 或 null 时在任意键顺序下使用 aria-label', () => {
    expect(
      mapAnchorControlAriaAttrs({
        'aria-label': 'A',
        'control-aria-label': undefined,
      }),
    ).toEqual({ 'control-aria-label': 'A' })

    expect(
      mapAnchorControlAriaAttrs({
        'control-aria-label': undefined,
        'aria-label': 'A',
      }),
    ).toEqual({ 'control-aria-label': 'A' })

    expect(
      mapAnchorControlAriaAttrs({
        'aria-label': 'A',
        'control-aria-label': null,
      }),
    ).toEqual({ 'control-aria-label': 'A' })

    expect(
      mapAnchorControlAriaAttrs({
        'control-aria-label': null,
        'aria-label': 'A',
      }),
    ).toEqual({ 'control-aria-label': 'A' })
  })

  it('aria-label 为 undefined 或 null 时不输出原键也不输出 control-aria-label', () => {
    expect(mapAnchorControlAriaAttrs({ 'aria-label': undefined })).toEqual({})
    expect(mapAnchorControlAriaAttrs({ 'aria-label': null })).toEqual({})
  })

  it('保留未映射的 aria-*、id、class、style、data-* 与事件监听', () => {
    const onFocus = vi.fn()
    const mapped = mapAnchorControlAriaAttrs({
      'aria-hidden': 'true',
      'aria-expanded': 'false',
      id: 'anchor-1',
      class: 'custom-class',
      style: { color: 'red' },
      'data-testid': 'demo-anchor',
      onFocus,
      'aria-label': 'GitHub',
    })

    expect(mapped).toEqual({
      'aria-hidden': 'true',
      'aria-expanded': 'false',
      id: 'anchor-1',
      class: 'custom-class',
      style: { color: 'red' },
      'data-testid': 'demo-anchor',
      onFocus,
      'control-aria-label': 'GitHub',
    })
  })
})
