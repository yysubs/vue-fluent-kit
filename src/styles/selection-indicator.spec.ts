// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const componentsCssPath = resolve(process.cwd(), 'src/styles/components.css')
const componentsCss = readFileSync(componentsCssPath, 'utf8')

/** 提取指定左花括号所在代码块的内部文本。 */
function extractBlockBody(css: string, startIndex: number): string {
  const openIndex = css.indexOf('{', startIndex)
  if (openIndex === -1) {
    return ''
  }
  let depth = 0
  for (let i = openIndex; i < css.length; i += 1) {
    if (css[i] === '{') {
      depth += 1
    } else if (css[i] === '}') {
      depth -= 1
      if (depth === 0) {
        return css.slice(openIndex + 1, i)
      }
    }
  }
  return ''
}

describe('通用选中指示条（.vfk-selection-indicator）', () => {
  it('使用 0 权重 :where() 定位，不覆写 position: sticky 冻结列', () => {
    expect(componentsCss).toMatch(/:where\(\.vfk-selection-indicator\)\s*\{\s*position:\s*relative;\s*\}/)
  })

  it('覆盖全部 6 种激活状态选择器并同时兼容默认伪元素与 --slot 直接子元素', () => {
    const triggers = [
      '.vfk-is-selected',
      '.is-active',
      "[aria-current]:not([aria-current='false'])",
      "[aria-selected='true']",
      "[data-selected='true']",
      '[selected]',
    ]
    for (const trigger of triggers) {
      expect(componentsCss).toContain(`.vfk-selection-indicator${trigger}`)
      expect(componentsCss).toContain(`.vfk-selection-indicator--slot${trigger}`)
    }
    expect(componentsCss).toContain('.vfk-selection-indicator--slot > .vfk-selection-indicator__bar')
    expect(componentsCss).toMatch(
      /\.vfk-selection-indicator:not\(\.vfk-selection-indicator--slot\)::before\s*\{\s*content:\s*'';\s*\}/,
    )
    expect(componentsCss).not.toMatch(/\.vfk-selection-indicator--slot\s*::before/)
    expect(componentsCss).not.toMatch(/\.vfk-selection-indicator--slot\s+\.vfk-selection-indicator__bar/)
  })

  it('提供四边修饰类与自定义颜色变量，横条模式清除竖条定位并支持自适应长度公式', () => {
    expect(componentsCss).toContain('var(--vfk-indicator-color, var(--colorCompoundBrandForeground1))')
    expect(componentsCss).toContain('var(--vfk-indicator-thickness, 3px)')
    expect(componentsCss).toContain('var(--vfk-indicator-offset, 4px)')
    expect(componentsCss).toContain('var(--vfk-indicator-offset, 0px)')
    expect(componentsCss).toContain('var(--vfk-indicator-padding-block, 8px)')
    expect(componentsCss).toContain('var(--vfk-indicator-padding-inline, 0px)')
    expect(componentsCss).toContain('var(--vfk-indicator-line-half, 0.5lh)')
    expect(componentsCss).toContain('var(--vfk-indicator-min-length, 16px)')
    expect(componentsCss).toContain('var(--vfk-indicator-edge-gap, 6px)')
    expect(componentsCss).toContain('var(--vfk-indicator-edge-gap, 0px)')
    expect(componentsCss).toContain('.vfk-selection-indicator--right')
    expect(componentsCss).toContain('.vfk-selection-indicator--top')
    expect(componentsCss).toContain('.vfk-selection-indicator--bottom')
    expect(componentsCss).toContain('width: auto;')
    expect(componentsCss).toContain('calc(50% - var(--vfk-indicator-min-length, 16px) / 2)')
  })

  it('在高对比度与降级动效媒体查询下处理指示条颜色与过渡', () => {
    const reducedIdx = componentsCss.indexOf('@media (prefers-reduced-motion: reduce)')
    expect(reducedIdx).toBeGreaterThanOrEqual(0)
    const reducedBody = extractBlockBody(componentsCss, reducedIdx)
    expect(reducedBody).toContain('.vfk-selection-indicator:not(.vfk-selection-indicator--slot)::before')
    expect(reducedBody).toContain('.vfk-selection-indicator--slot > .vfk-selection-indicator__bar')
    expect(reducedBody).toMatch(/transition(?:-duration)?:\s*(?:none|0\.01ms)/)

    const forcedIdx = componentsCss.indexOf('@media (forced-colors: active)')
    expect(forcedIdx).toBeGreaterThanOrEqual(0)
    const forcedBody = extractBlockBody(componentsCss, forcedIdx)
    expect(forcedBody).toContain('.vfk-selection-indicator:not(.vfk-selection-indicator--slot)::before')
    expect(forcedBody).toContain('.vfk-selection-indicator--slot > .vfk-selection-indicator__bar')
    expect(forcedBody).toContain('background-color: Highlight;')
  })

  it('VfkCard 与 VfkNavItem 接入通用指示条并移除旧的 nav-item 硬编码竖条', () => {
    expect(componentsCss).toContain('.vfk-card.vfk-selection-indicator')
    const cardIdx = componentsCss.indexOf('.vfk-card.vfk-selection-indicator')
    expect(extractBlockBody(componentsCss, cardIdx)).toContain('isolation: isolate;')
    const cardBeforeIdx = componentsCss.indexOf('.vfk-card.vfk-selection-indicator::before')
    expect(cardBeforeIdx).toBeGreaterThanOrEqual(0)
    expect(extractBlockBody(componentsCss, cardBeforeIdx)).toContain('z-index: 1;')
    expect(componentsCss).toContain('--vfk-indicator-padding-block: var(--vfk-card-padding);')
    expect(componentsCss).toContain('--vfk-indicator-padding-inline: var(--vfk-card-padding);')
    expect(componentsCss).toContain('--vfk-indicator-padding-block: var(--spacingVerticalMNudge);')
    expect(componentsCss).toContain('.vfk-nav-item[expanded]:not([empty])::before')
    expect(componentsCss).not.toContain('.vfk-nav-item[selected]::before')
  })
})
