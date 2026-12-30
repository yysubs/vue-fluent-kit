import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import {
  applyBrandTokens,
  applyNeutralTokens,
  applyRadiusTokens,
  resetBrandTokens,
  resetNeutralTokens,
  resetRadiusTokens,
  resolveNeutralTokens,
  resolveRadiusTokens,
  setVfkTheme,
  useTheme,
  VfkThemeProvider,
  type BrandVariants,
  type NeutralTokensConfig,
  type RadiusPreset,
} from './index'

const tokensCss = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8')

const sampleBrand: BrandVariants = {
  10: '#021a1b',
  20: '#043234',
  30: '#05494c',
  40: '#056064',
  50: '#04777c',
  60: '#038387',
  70: '#0f9599',
  80: '#27a6aa',
  90: '#42b8bc',
  100: '#5fc9cd',
  110: '#7ed8db',
  120: '#9de5e7',
  130: '#bceff0',
  140: '#d7f6f7',
  150: '#ecfbfb',
  160: '#f7fefe',
}

const accentBrand: BrandVariants = {
  10: '#2b0b1e',
  20: '#4a1234',
  30: '#69184a',
  40: '#891f61',
  50: '#a82778',
  60: '#c73390',
  70: '#da4ba5',
  80: '#e868b8',
  90: '#f085c8',
  100: '#f5a1d6',
  110: '#f8bce2',
  120: '#fad4ec',
  130: '#fce7f4',
  140: '#fdf2f9',
  150: '#fef8fc',
  160: '#fffdfe',
}

const mountedWrappers: VueWrapper[] = []
const injectedStyles: HTMLStyleElement[] = []
const createdHosts: HTMLElement[] = []

function injectStyle(cssText: string): HTMLStyleElement {
  const style = document.createElement('style')
  style.textContent = cssText
  document.head.appendChild(style)
  injectedStyles.push(style)
  return style
}

function createHost(): HTMLElement {
  const host = document.createElement('div')
  document.body.appendChild(host)
  createdHosts.push(host)
  return host
}

function readCssVar(target: Element, name: string): string {
  return getComputedStyle(target).getPropertyValue(name).trim()
}

afterEach(() => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount()
  }
  while (createdHosts.length > 0) {
    const host = createdHosts.pop()
    if (host) {
      resetNeutralTokens(host)
      resetBrandTokens(host)
      resetRadiusTokens(host)
      host.remove()
    }
  }
  while (injectedStyles.length > 0) {
    injectedStyles.pop()?.remove()
  }
  resetNeutralTokens()
  resetBrandTokens()
  resetRadiusTokens()
  setVfkTheme('system')
  document.documentElement.removeAttribute('data-vfk-theme')
})

describe('theme utilities', () => {
  it('默认跟随系统主题，并支持通过 useTheme 手动切换浅色与深色模式', async () => {
    const { mode, resolvedTheme, setTheme, toggleTheme } = useTheme()

    expect(mode.value).toBe('system')
    expect(resolvedTheme.value).toBe('light')

    setTheme('dark')
    await nextTick()
    expect(mode.value).toBe('dark')
    expect(resolvedTheme.value).toBe('dark')
    expect(document.documentElement.getAttribute('data-vfk-theme')).toBe('dark')

    toggleTheme()
    await nextTick()
    expect(resolvedTheme.value).toBe('light')
    expect(document.documentElement.getAttribute('data-vfk-theme')).toBe('light')
  })

  it('全局 applyBrandTokens 不写入行内样式，且在浅色与深色主题下覆盖默认变量', async () => {
    injectStyle(tokensCss)
    expect(readCssVar(document.documentElement, '--colorBrandBackground')).toBe('#0f6cbd')

    applyBrandTokens(sampleBrand)
    expect(document.documentElement.style.getPropertyValue('--colorBrandBackground')).toBe('')
    expect(document.head.querySelector('style[data-vfk-brand-tokens="global"]')).not.toBeNull()
    expect(readCssVar(document.documentElement, '--colorBrandBackground')).toBe(sampleBrand[80])

    setVfkTheme('dark')
    await nextTick()
    expect(document.documentElement.style.getPropertyValue('--colorBrandBackground')).toBe('')
    expect(readCssVar(document.documentElement, '--colorBrandBackground')).toBe(sampleBrand[70])
  })

  it('启用全局品牌色后，消费方未分层 CSS 在 [data-vfk-theme="dark"] 的覆写可正常生效', async () => {
    injectStyle(`
      [data-vfk-theme='dark'] {
        --colorBrandBackground: #e6f4f1;
        --colorNeutralForegroundOnBrand: #112221;
      }
    `)
    injectStyle(tokensCss)

    applyBrandTokens(sampleBrand)
    setVfkTheme('dark')
    await nextTick()

    expect(readCssVar(document.documentElement, '--colorBrandBackground')).toBe('#e6f4f1')
    expect(readCssVar(document.documentElement, '--colorNeutralForegroundOnBrand')).toBe('#112221')

    setVfkTheme('light')
    await nextTick()
    expect(readCssVar(document.documentElement, '--colorBrandBackground')).toBe(sampleBrand[80])
    expect(readCssVar(document.documentElement, '--colorNeutralForegroundOnBrand')).toBe('#ffffff')
  })

  it('resetBrandTokens() 移除全局样式节点并恢复 tokens.css 默认变量', async () => {
    injectStyle(tokensCss)
    const { activeBrand } = useTheme()

    applyBrandTokens(sampleBrand)
    await nextTick()
    expect(activeBrand.value).toBe(sampleBrand)
    expect(document.head.querySelector('style[data-vfk-brand-tokens="global"]')).not.toBeNull()
    expect(readCssVar(document.documentElement, '--colorBrandBackground')).toBe(sampleBrand[80])

    resetBrandTokens()
    await nextTick()
    expect(activeBrand.value).toBeNull()
    expect(document.head.querySelector('style[data-vfk-brand-tokens="global"]')).toBeNull()
    expect(readCssVar(document.documentElement, '--colorBrandBackground')).toBe('#0f6cbd')

    setVfkTheme('dark')
    await nextTick()
    expect(readCssVar(document.documentElement, '--colorBrandBackground')).toBe('#115ea3')
  })

  it('VfkThemeProvider 未传 brand 时不写行内样式与局部 scope，沿用全局品牌色并响应消费方深色覆写', async () => {
    injectStyle(tokensCss)
    const { activeBrand } = useTheme()
    const lightWrapper = mount(VfkThemeProvider, {
      attachTo: document.body,
      props: { theme: 'light' },
    })
    const darkWrapper = mount(VfkThemeProvider, {
      attachTo: document.body,
      props: { theme: 'dark' },
    })
    mountedWrappers.push(lightWrapper, darkWrapper)

    applyBrandTokens(sampleBrand)
    await nextTick()

    expect(activeBrand.value).toBe(sampleBrand)
    const lightEl = lightWrapper.element as HTMLElement
    const darkEl = darkWrapper.element as HTMLElement

    expect(lightEl.style.getPropertyValue('--colorBrandBackground')).toBe('')
    expect(darkEl.style.getPropertyValue('--colorBrandBackground')).toBe('')
    expect(lightEl.hasAttribute('data-vfk-brand-scope')).toBe(false)
    expect(darkEl.hasAttribute('data-vfk-brand-scope')).toBe(false)
    expect(document.head.querySelector('style[data-vfk-brand-tokens="scoped"]')).toBeNull()

    expect(readCssVar(lightEl, '--colorBrandBackground')).toBe(sampleBrand[80])
    expect(readCssVar(darkEl, '--colorBrandBackground')).toBe(sampleBrand[70])

    const consumerStyle = injectStyle(`
      [data-vfk-theme='dark'] {
        --colorBrandBackground: #223344;
        --colorNeutralForegroundOnBrand: #fefefe;
      }
    `)
    expect(readCssVar(darkEl, '--colorBrandBackground')).toBe('#223344')
    expect(readCssVar(darkEl, '--colorNeutralForegroundOnBrand')).toBe('#fefefe')
    expect(readCssVar(lightEl, '--colorBrandBackground')).toBe(sampleBrand[80])

    consumerStyle.remove()
    resetBrandTokens()
    await nextTick()

    expect(activeBrand.value).toBeNull()
    expect(readCssVar(lightEl, '--colorBrandBackground')).toBe('#0f6cbd')
    expect(readCssVar(darkEl, '--colorBrandBackground')).toBe('#115ea3')
  })

  it('VfkThemeProvider 传入 brand 时通过局部作用域层覆写全局品牌色，移除 prop 或卸载后完整清理', async () => {
    injectStyle(tokensCss)

    const wrapper = mount(VfkThemeProvider, {
      attachTo: document.body,
      props: {
        theme: 'dark',
        brand: accentBrand,
      },
      slots: {
        default: '<span>Scoped Content</span>',
      },
    })
    mountedWrappers.push(wrapper)

    applyBrandTokens(sampleBrand)
    await nextTick()

    const el = wrapper.element as HTMLElement
    expect(el.getAttribute('data-vfk-theme')).toBe('dark')
    expect(el.style.getPropertyValue('--colorBrandBackground')).toBe('')
    expect(el.hasAttribute('data-vfk-brand-scope')).toBe(true)

    const globalStyle = document.head.querySelector('style[data-vfk-brand-tokens="global"]')
    const scopedStyle = document.head.querySelector('style[data-vfk-brand-tokens="scoped"]')
    expect(globalStyle).not.toBeNull()
    expect(scopedStyle).not.toBeNull()
    if (globalStyle && scopedStyle) {
      expect(
        Boolean(globalStyle.compareDocumentPosition(scopedStyle) & Node.DOCUMENT_POSITION_FOLLOWING),
      ).toBe(true)
    }

    expect(readCssVar(el, '--colorBrandBackground')).toBe(accentBrand[70])

    await wrapper.setProps({ brand: undefined })
    await nextTick()
    expect(el.hasAttribute('data-vfk-brand-scope')).toBe(false)
    expect(document.head.querySelector('style[data-vfk-brand-tokens="scoped"]')).toBeNull()
    expect(readCssVar(el, '--colorBrandBackground')).toBe(sampleBrand[70])

    await wrapper.setProps({ brand: accentBrand })
    await nextTick()
    expect(el.hasAttribute('data-vfk-brand-scope')).toBe(true)
    expect(document.head.querySelector('style[data-vfk-brand-tokens="scoped"]')).not.toBeNull()

    wrapper.unmount()
    expect(el.hasAttribute('data-vfk-brand-scope')).toBe(false)
    expect(document.head.querySelector('style[data-vfk-brand-tokens="scoped"]')).toBeNull()
  })

  it('显式传入非根 target 时通过局部作用域层应用与重置自定义品牌色', () => {
    injectStyle(tokensCss)
    const { activeBrand } = useTheme()
    const hostA = createHost()
    const hostB = createHost()

    applyBrandTokens(sampleBrand, 'light', hostA)
    applyBrandTokens(accentBrand, 'dark', hostB)
    expect(activeBrand.value).toBeNull()
    expect(hostA.style.getPropertyValue('--colorBrandBackground')).toBe('')
    expect(hostA.hasAttribute('data-vfk-brand-scope')).toBe(true)
    expect(hostB.hasAttribute('data-vfk-brand-scope')).toBe(true)
    expect(readCssVar(hostA, '--colorBrandBackground')).toBe(sampleBrand[80])
    expect(readCssVar(hostB, '--colorBrandBackground')).toBe(accentBrand[70])

    applyBrandTokens(sampleBrand, 'dark', hostA)
    expect(readCssVar(hostA, '--colorBrandBackground')).toBe(sampleBrand[70])

    resetBrandTokens(hostA)
    expect(hostA.hasAttribute('data-vfk-brand-scope')).toBe(false)
    expect(document.head.querySelector('style[data-vfk-brand-tokens="scoped"]')).not.toBeNull()
    expect(readCssVar(hostA, '--colorBrandBackground')).toBe('#0f6cbd')
    expect(readCssVar(hostB, '--colorBrandBackground')).toBe(accentBrand[70])

    resetBrandTokens(hostB)
    expect(hostB.hasAttribute('data-vfk-brand-scope')).toBe(false)
    expect(document.head.querySelector('style[data-vfk-brand-tokens="scoped"]')).toBeNull()

    applyBrandTokens(sampleBrand, 'light', document.documentElement)
    expect(activeBrand.value).toBeNull()
    expect(document.documentElement.hasAttribute('data-vfk-brand-scope')).toBe(false)
    expect(document.documentElement.style.getPropertyValue('--colorBrandBackground')).toBe('')
    expect(readCssVar(document.documentElement, '--colorBrandBackground')).toBe(sampleBrand[80])

    document.documentElement.removeAttribute('data-vfk-theme')
    applyBrandTokens(sampleBrand, 'dark', document.documentElement)
    expect(readCssVar(document.documentElement, '--colorBrandBackground')).toBe(sampleBrand[70])

    resetBrandTokens(document.documentElement)
    expect(document.head.querySelector('style[data-vfk-brand-tokens="global"]')).toBeNull()
    expect(readCssVar(document.documentElement, '--colorBrandBackground')).toBe('#0f6cbd')
  })
})

describe('radius theme utilities', () => {
  it('resolveRadiusTokens 正确解析全部预设档位并保持 None 与 Circular 不变', () => {
    const expectedByPreset: Record<RadiusPreset, string[]> = {
      none: ['0', '0', '0', '0', '0', '0', '0', '0', '0'],
      small: ['1px', '2px', '3px', '4px', '6px', '8px', '12px', '16px', '20px'],
      medium: ['2px', '4px', '6px', '8px', '12px', '16px', '24px', '32px', '40px'],
      large: ['3px', '6px', '9px', '12px', '18px', '24px', '36px', '48px', '60px'],
      xlarge: ['4px', '8px', '12px', '16px', '24px', '32px', '48px', '64px', '80px'],
      '2xlarge': ['6px', '12px', '18px', '24px', '36px', '48px', '72px', '96px', '120px'],
    }

    for (const [preset, expected] of Object.entries(expectedByPreset) as Array<
      [RadiusPreset, string[]]
    >) {
      const tokens = resolveRadiusTokens(preset)
      expect(tokens.borderRadiusNone).toBe('0')
      expect(tokens.borderRadiusCircular).toBe('10000px')
      expect([
        tokens.borderRadiusSmall,
        tokens.borderRadiusMedium,
        tokens.borderRadiusLarge,
        tokens.borderRadiusXLarge,
        tokens.borderRadius2XLarge,
        tokens.borderRadius3XLarge,
        tokens.borderRadius4XLarge,
        tokens.borderRadius5XLarge,
        tokens.borderRadius6XLarge,
      ]).toEqual(expected)
    }

    expect(resolveRadiusTokens('  XLarge  ')).toEqual(resolveRadiusTokens('xlarge'))
    expect(resolveRadiusTokens('2XLARGE')).toEqual(resolveRadiusTokens('2xlarge'))
  })

  it('resolveRadiusTokens 正确处理数值 8、0、1、负数与 NaN/Infinity', () => {
    expect(resolveRadiusTokens(8)).toEqual({
      borderRadiusNone: '0',
      borderRadiusSmall: '4px',
      borderRadiusMedium: '8px',
      borderRadiusLarge: '12px',
      borderRadiusXLarge: '16px',
      borderRadius2XLarge: '24px',
      borderRadius3XLarge: '32px',
      borderRadius4XLarge: '48px',
      borderRadius5XLarge: '64px',
      borderRadius6XLarge: '80px',
      borderRadiusCircular: '10000px',
    })

    const zeroTokens = resolveRadiusTokens(0)
    expect(zeroTokens.borderRadiusSmall).toBe('0')
    expect(zeroTokens.borderRadius6XLarge).toBe('0')
    expect(zeroTokens.borderRadiusNone).toBe('0')
    expect(zeroTokens.borderRadiusCircular).toBe('10000px')

    expect(resolveRadiusTokens(-6)).toEqual(zeroTokens)
    expect(resolveRadiusTokens(1).borderRadiusSmall).toBe('1px')
    expect(resolveRadiusTokens(Number.NaN)).toEqual(resolveRadiusTokens('medium'))
    expect(resolveRadiusTokens(Number.POSITIVE_INFINITY)).toEqual(resolveRadiusTokens('medium'))
  })

  it('resolveRadiusTokens 正确处理 px 字符串、等价零值、CSS 长度与异常字符串回退', () => {
    expect(resolveRadiusTokens('10px')).toEqual({
      borderRadiusNone: '0',
      borderRadiusSmall: '5px',
      borderRadiusMedium: '10px',
      borderRadiusLarge: '15px',
      borderRadiusXLarge: '20px',
      borderRadius2XLarge: '30px',
      borderRadius3XLarge: '40px',
      borderRadius4XLarge: '60px',
      borderRadius5XLarge: '80px',
      borderRadius6XLarge: '100px',
      borderRadiusCircular: '10000px',
    })
    expect(resolveRadiusTokens('  10  ')).toEqual(resolveRadiusTokens('10px'))
    expect(resolveRadiusTokens('0')).toEqual(resolveRadiusTokens(0))
    expect(resolveRadiusTokens('0px')).toEqual(resolveRadiusTokens(0))
    expect(resolveRadiusTokens('0.0px')).toEqual(resolveRadiusTokens(0))
    expect(resolveRadiusTokens('0rem')).toEqual(resolveRadiusTokens(0))

    const remTokens = resolveRadiusTokens('0.5rem')
    expect(remTokens.borderRadiusNone).toBe('0')
    expect(remTokens.borderRadiusSmall).toBe('calc(0.5rem * 0.5)')
    expect(remTokens.borderRadiusMedium).toBe('calc(0.5rem * 1)')
    expect(remTokens.borderRadiusLarge).toBe('calc(0.5rem * 1.5)')
    expect(remTokens.borderRadiusXLarge).toBe('calc(0.5rem * 2)')
    expect(remTokens.borderRadius2XLarge).toBe('calc(0.5rem * 3)')
    expect(remTokens.borderRadius3XLarge).toBe('calc(0.5rem * 4)')
    expect(remTokens.borderRadius4XLarge).toBe('calc(0.5rem * 6)')
    expect(remTokens.borderRadius5XLarge).toBe('calc(0.5rem * 8)')
    expect(remTokens.borderRadius6XLarge).toBe('calc(0.5rem * 10)')
    expect(remTokens.borderRadiusCircular).toBe('10000px')

    expect(resolveRadiusTokens('   ')).toEqual(resolveRadiusTokens('medium'))
    expect(resolveRadiusTokens(';{}<>')).toEqual(resolveRadiusTokens('medium'))
  })

  it('resolveRadiusTokens 支持逐档对象覆写并允许显式修改 None 与 Circular', () => {
    const tokens = resolveRadiusTokens({
      borderRadiusNone: 2,
      borderRadiusSmall: 0,
      borderRadiusMedium: -4,
      borderRadiusLarge: Number.NaN,
      borderRadiusXLarge: '12px;color:red',
      borderRadius2XLarge: '   ',
      borderRadius3XLarge: '1.25rem',
      borderRadiusCircular: '8px',
    })

    expect(tokens.borderRadiusNone).toBe('2px')
    expect(tokens.borderRadiusSmall).toBe('0')
    expect(tokens.borderRadiusMedium).toBe('0')
    expect(tokens.borderRadiusLarge).toBe('6px')
    expect(tokens.borderRadiusXLarge).toBe('12pxcolor:red')
    expect(tokens.borderRadius2XLarge).toBe('12px')
    expect(tokens.borderRadius3XLarge).toBe('1.25rem')
    expect(tokens.borderRadius4XLarge).toBe('24px')
    expect(tokens.borderRadiusCircular).toBe('8px')
  })

  it('全局 applyRadiusTokens 不写行内样式，可被未分层 CSS 覆写，并可由 resetRadiusTokens 恢复', () => {
    injectStyle(tokensCss)
    const { activeRadius } = useTheme()

    expect(readCssVar(document.documentElement, '--borderRadiusMedium')).toBe('4px')
    expect(activeRadius.value).toBeNull()

    applyRadiusTokens('xlarge')
    expect(activeRadius.value).toBe('xlarge')
    expect(document.documentElement.style.getPropertyValue('--borderRadiusMedium')).toBe('')
    expect(document.head.querySelector('style[data-vfk-radius-tokens="global"]')).not.toBeNull()
    expect(readCssVar(document.documentElement, '--borderRadiusSmall')).toBe('4px')
    expect(readCssVar(document.documentElement, '--borderRadiusMedium')).toBe('8px')
    expect(readCssVar(document.documentElement, '--borderRadius6XLarge')).toBe('80px')
    expect(readCssVar(document.documentElement, '--borderRadiusNone')).toBe('0')
    expect(readCssVar(document.documentElement, '--borderRadiusCircular')).toBe('10000px')

    const consumerStyle = injectStyle(`
      :root {
        --borderRadiusMedium: 14px;
      }
    `)
    expect(readCssVar(document.documentElement, '--borderRadiusMedium')).toBe('14px')
    consumerStyle.remove()
    expect(readCssVar(document.documentElement, '--borderRadiusMedium')).toBe('8px')

    resetRadiusTokens()
    expect(activeRadius.value).toBeNull()
    expect(document.head.querySelector('style[data-vfk-radius-tokens="global"]')).toBeNull()
    expect(readCssVar(document.documentElement, '--borderRadiusMedium')).toBe('4px')

    applyRadiusTokens(10, document.documentElement)
    expect(activeRadius.value).toBeNull()
    expect(document.documentElement.hasAttribute('data-vfk-radius-scope')).toBe(false)
    expect(readCssVar(document.documentElement, '--borderRadiusMedium')).toBe('10px')
    resetRadiusTokens(document.documentElement)
    expect(readCssVar(document.documentElement, '--borderRadiusMedium')).toBe('4px')
  })

  it('局部 applyRadiusTokens 与全局样式节点顺序正确，并可按宿主独立清理', () => {
    injectStyle(tokensCss)
    const hostA = createHost()
    const hostB = createHost()

    applyRadiusTokens(0, hostA)
    applyRadiusTokens('large', hostB)
    applyRadiusTokens('xlarge')

    const globalStyle = document.head.querySelector('style[data-vfk-radius-tokens="global"]')
    const scopedStyle = document.head.querySelector('style[data-vfk-radius-tokens="scoped"]')
    expect(globalStyle).not.toBeNull()
    expect(scopedStyle).not.toBeNull()
    if (globalStyle && scopedStyle) {
      expect(
        Boolean(globalStyle.compareDocumentPosition(scopedStyle) & Node.DOCUMENT_POSITION_FOLLOWING),
      ).toBe(true)
    }

    expect(hostA.style.getPropertyValue('--borderRadiusMedium')).toBe('')
    expect(readCssVar(document.documentElement, '--borderRadiusMedium')).toBe('8px')
    expect(readCssVar(hostA, '--borderRadiusMedium')).toBe('0')
    expect(readCssVar(hostB, '--borderRadiusMedium')).toBe('6px')

    resetRadiusTokens(hostA)
    expect(hostA.hasAttribute('data-vfk-radius-scope')).toBe(false)
    expect(readCssVar(hostA, '--borderRadiusMedium')).toBe('8px')
    expect(readCssVar(hostB, '--borderRadiusMedium')).toBe('6px')
    expect(document.head.querySelector('style[data-vfk-radius-tokens="scoped"]')).not.toBeNull()

    resetRadiusTokens(hostB)
    expect(hostB.hasAttribute('data-vfk-radius-scope')).toBe(false)
    expect(document.head.querySelector('style[data-vfk-radius-tokens="scoped"]')).toBeNull()
  })

  it('VfkThemeProvider 支持 :radius 局部生效、动态切换、卸载清理并与 brand 共存互不干扰', async () => {
    injectStyle(tokensCss)
    applyBrandTokens(sampleBrand)
    applyRadiusTokens('small')

    const wrapper = mount(VfkThemeProvider, {
      attachTo: document.body,
      props: {
        theme: 'dark',
        brand: accentBrand,
        radius: 0,
      },
      slots: {
        default: '<span>Brand and Radius</span>',
      },
    })
    mountedWrappers.push(wrapper)
    await nextTick()

    const el = wrapper.element as HTMLElement
    expect(el.hasAttribute('data-vfk-brand-scope')).toBe(true)
    expect(el.hasAttribute('data-vfk-radius-scope')).toBe(true)
    expect(el.style.getPropertyValue('--borderRadiusMedium')).toBe('')
    expect(readCssVar(el, '--colorBrandBackground')).toBe(accentBrand[70])
    expect(readCssVar(el, '--borderRadiusMedium')).toBe('0')
    expect(readCssVar(document.documentElement, '--borderRadiusMedium')).toBe('2px')

    await wrapper.setProps({ radius: '2xlarge' })
    await nextTick()
    expect(readCssVar(el, '--borderRadiusMedium')).toBe('12px')
    expect(readCssVar(el, '--borderRadius6XLarge')).toBe('120px')
    expect(readCssVar(el, '--colorBrandBackground')).toBe(accentBrand[70])

    await wrapper.setProps({ radius: undefined })
    await nextTick()
    expect(el.hasAttribute('data-vfk-radius-scope')).toBe(false)
    expect(document.head.querySelector('style[data-vfk-radius-tokens="scoped"]')).toBeNull()
    expect(el.hasAttribute('data-vfk-brand-scope')).toBe(true)
    expect(readCssVar(el, '--borderRadiusMedium')).toBe('2px')
    expect(readCssVar(el, '--colorBrandBackground')).toBe(accentBrand[70])

    await wrapper.setProps({ radius: { borderRadiusMedium: '14px' }, brand: undefined })
    await nextTick()
    expect(el.hasAttribute('data-vfk-brand-scope')).toBe(false)
    expect(document.head.querySelector('style[data-vfk-brand-tokens="scoped"]')).toBeNull()
    expect(el.hasAttribute('data-vfk-radius-scope')).toBe(true)
    expect(readCssVar(el, '--borderRadiusMedium')).toBe('14px')
    expect(readCssVar(el, '--colorBrandBackground')).toBe(sampleBrand[70])

    wrapper.unmount()
    expect(el.hasAttribute('data-vfk-radius-scope')).toBe(false)
    expect(document.head.querySelector('style[data-vfk-radius-tokens="scoped"]')).toBeNull()
    expect(readCssVar(document.documentElement, '--borderRadiusMedium')).toBe('2px')
    expect(readCssVar(document.documentElement, '--colorBrandBackground')).toBe(sampleBrand[80])
  })
})

describe('neutral theme utilities', () => {
  const pairedNeutral: NeutralTokensConfig = {
    light: {
      colorNeutralBackground1: '#fcfcfd',
      colorNeutralStroke1: '#9aa4b2',
      colorSubtleBackgroundHover: '#eef1f5',
      colorTransparentBackground: 'rgba(0, 0, 0, 0)',
      colorBackgroundOverlay: 'rgba(15, 23, 42, 0.35)',
      colorStrokeFocus2: '#111827',
    },
    dark: {
      colorNeutralBackground1: '#181a1f',
      colorNeutralStroke1: '#6e7681',
      colorSubtleBackgroundHover: '#262a33',
      colorScrollbarOverlay: 'rgba(226, 232, 240, 0.55)',
      colorStrokeFocus1: '#0b0d10',
    },
  }

  it('resolveNeutralTokens 正确解析分明暗双表与单表，并过滤非法键、含 Brand 键与空白值', () => {
    const rawMixed: Record<string, string> = {
      colorNeutralBackground1: '  #fafbfc  ',
      colorNeutralForeground1: '#123456;color:red\n{}<>',
      colorNeutralForegroundOnBrand: '#000000',
      colorNeutralForeground2BrandHover: '#ff0000',
      colorBrandBackground: '#123456',
      colorStatusDangerBackground1: '#ffeeee',
      borderRadiusMedium: '8px',
      colorNeutralStroke1: '   ',
      colorNeutralStroke2: ';{}<>',
      colorStrokeFocus2: '#101010',
    }

    expect(resolveNeutralTokens(rawMixed, 'light')).toEqual({
      colorNeutralBackground1: '#fafbfc',
      colorNeutralForeground1: '#123456color:red',
      colorStrokeFocus2: '#101010',
    })

    expect(resolveNeutralTokens(pairedNeutral, 'light')).toEqual({
      colorNeutralBackground1: '#fcfcfd',
      colorNeutralStroke1: '#9aa4b2',
      colorSubtleBackgroundHover: '#eef1f5',
      colorTransparentBackground: 'rgba(0, 0, 0, 0)',
      colorBackgroundOverlay: 'rgba(15, 23, 42, 0.35)',
      colorStrokeFocus2: '#111827',
    })

    expect(resolveNeutralTokens(pairedNeutral, 'dark')).toEqual({
      colorNeutralBackground1: '#181a1f',
      colorNeutralStroke1: '#6e7681',
      colorSubtleBackgroundHover: '#262a33',
      colorScrollbarOverlay: 'rgba(226, 232, 240, 0.55)',
      colorStrokeFocus1: '#0b0d10',
    })

    expect(resolveNeutralTokens({ light: {} }, 'dark')).toEqual({})
  })

  it('全局 applyNeutralTokens 不写行内样式，随主题同步 :root 与 [data-vfk-theme]，可被未分层 CSS 覆写且空配置移除节点', async () => {
    injectStyle(tokensCss)
    const { activeNeutral } = useTheme()

    expect(activeNeutral.value).toBeNull()
    expect(readCssVar(document.documentElement, '--colorNeutralBackground1')).toBe('#ffffff')

    applyNeutralTokens(pairedNeutral)
    await nextTick()
    expect(activeNeutral.value).toBe(pairedNeutral)
    expect(document.documentElement.style.getPropertyValue('--colorNeutralBackground1')).toBe('')
    expect(document.head.querySelector('style[data-vfk-neutral-tokens="global"]')).not.toBeNull()
    expect(readCssVar(document.documentElement, '--colorNeutralBackground1')).toBe('#fcfcfd')
    expect(readCssVar(document.documentElement, '--colorNeutralStroke1')).toBe('#9aa4b2')

    setVfkTheme('dark')
    await nextTick()
    expect(readCssVar(document.documentElement, '--colorNeutralBackground1')).toBe('#181a1f')
    expect(readCssVar(document.documentElement, '--colorNeutralStroke1')).toBe('#6e7681')

    const consumerStyle = injectStyle(`
      [data-vfk-theme='dark'] {
        --colorNeutralBackground1: #101214;
      }
    `)
    expect(readCssVar(document.documentElement, '--colorNeutralBackground1')).toBe('#101214')
    consumerStyle.remove()
    expect(readCssVar(document.documentElement, '--colorNeutralBackground1')).toBe('#181a1f')

    applyNeutralTokens({ colorNeutralBackground2: '#f2f4f7' })
    await nextTick()
    expect(readCssVar(document.documentElement, '--colorNeutralBackground2')).toBe('#f2f4f7')
    setVfkTheme('light')
    await nextTick()
    expect(readCssVar(document.documentElement, '--colorNeutralBackground2')).toBe('#f2f4f7')

    applyNeutralTokens({ light: { colorNeutralBackground1: '   ' }, dark: {} })
    await nextTick()
    expect(activeNeutral.value).toBeNull()
    expect(document.head.querySelector('style[data-vfk-neutral-tokens="global"]')).toBeNull()
    expect(readCssVar(document.documentElement, '--colorNeutralBackground1')).toBe('#ffffff')

    document.documentElement.removeAttribute('data-vfk-theme')
    applyNeutralTokens(pairedNeutral, 'dark', document.documentElement)
    expect(activeNeutral.value).toBeNull()
    expect(document.documentElement.hasAttribute('data-vfk-neutral-scope')).toBe(false)
    expect(readCssVar(document.documentElement, '--colorNeutralBackground1')).toBe('#181a1f')

    resetNeutralTokens(document.documentElement)
    expect(document.head.querySelector('style[data-vfk-neutral-tokens="global"]')).toBeNull()
    expect(readCssVar(document.documentElement, '--colorNeutralBackground1')).toBe('#ffffff')
  })

  it('局部 applyNeutralTokens 与全局样式节点顺序正确，并支持多宿主独立清理', () => {
    injectStyle(tokensCss)
    const { activeNeutral } = useTheme()
    const hostA = createHost()
    const hostB = createHost()

    applyNeutralTokens(pairedNeutral, 'light', hostA)
    applyNeutralTokens({ colorNeutralBackground1: '#23272f' }, 'dark', hostB)
    applyNeutralTokens({ colorNeutralBackground1: '#f0f1f4' })

    const globalStyle = document.head.querySelector('style[data-vfk-neutral-tokens="global"]')
    const scopedStyle = document.head.querySelector('style[data-vfk-neutral-tokens="scoped"]')
    expect(activeNeutral.value).not.toBeNull()
    expect(globalStyle).not.toBeNull()
    expect(scopedStyle).not.toBeNull()
    if (globalStyle && scopedStyle) {
      expect(
        Boolean(globalStyle.compareDocumentPosition(scopedStyle) & Node.DOCUMENT_POSITION_FOLLOWING),
      ).toBe(true)
    }

    expect(hostA.style.getPropertyValue('--colorNeutralBackground1')).toBe('')
    expect(readCssVar(document.documentElement, '--colorNeutralBackground1')).toBe('#f0f1f4')
    expect(readCssVar(hostA, '--colorNeutralBackground1')).toBe('#fcfcfd')
    expect(readCssVar(hostB, '--colorNeutralBackground1')).toBe('#23272f')

    applyNeutralTokens({ light: { colorNeutralBackground1: '   ' } }, 'light', hostA)
    expect(hostA.hasAttribute('data-vfk-neutral-scope')).toBe(false)
    expect(readCssVar(hostA, '--colorNeutralBackground1')).toBe('#f0f1f4')
    expect(readCssVar(hostB, '--colorNeutralBackground1')).toBe('#23272f')
    expect(document.head.querySelector('style[data-vfk-neutral-tokens="scoped"]')).not.toBeNull()

    resetNeutralTokens(hostB)
    expect(hostB.hasAttribute('data-vfk-neutral-scope')).toBe(false)
    expect(document.head.querySelector('style[data-vfk-neutral-tokens="scoped"]')).toBeNull()
  })

  it('VfkThemeProvider 支持 :neutral 局部生效、随 theme 切换、动态更新清理并与 :brand 和 :radius 共存互不干扰', async () => {
    injectStyle(tokensCss)
    applyNeutralTokens({
      light: { colorNeutralBackground1: '#f5f6f8' },
      dark: { colorNeutralBackground1: '#14161a' },
    })
    applyBrandTokens(sampleBrand)
    applyRadiusTokens('small')

    const wrapper = mount(VfkThemeProvider, {
      attachTo: document.body,
      props: {
        theme: 'light',
        neutral: pairedNeutral,
        brand: accentBrand,
        radius: 0,
      },
      slots: {
        default: '<span>Neutral, Brand and Radius</span>',
      },
    })
    mountedWrappers.push(wrapper)
    await nextTick()

    const el = wrapper.element as HTMLElement
    expect(el.hasAttribute('data-vfk-neutral-scope')).toBe(true)
    expect(el.hasAttribute('data-vfk-brand-scope')).toBe(true)
    expect(el.hasAttribute('data-vfk-radius-scope')).toBe(true)
    expect(el.style.getPropertyValue('--colorNeutralBackground1')).toBe('')
    expect(readCssVar(el, '--colorNeutralBackground1')).toBe('#fcfcfd')
    expect(readCssVar(el, '--colorBrandBackground')).toBe(accentBrand[80])
    expect(readCssVar(el, '--borderRadiusMedium')).toBe('0')

    await wrapper.setProps({ theme: 'dark' })
    await nextTick()
    expect(readCssVar(el, '--colorNeutralBackground1')).toBe('#181a1f')
    expect(readCssVar(el, '--colorNeutralStroke1')).toBe('#6e7681')
    expect(readCssVar(el, '--colorBrandBackground')).toBe(accentBrand[70])
    expect(readCssVar(el, '--borderRadiusMedium')).toBe('0')

    await wrapper.setProps({
      neutral: { dark: { colorNeutralBackground1: '#20242c' } },
    })
    await nextTick()
    expect(readCssVar(el, '--colorNeutralBackground1')).toBe('#20242c')

    await wrapper.setProps({ neutral: undefined })
    await nextTick()
    expect(el.hasAttribute('data-vfk-neutral-scope')).toBe(false)
    expect(document.head.querySelector('style[data-vfk-neutral-tokens="scoped"]')).toBeNull()
    expect(el.hasAttribute('data-vfk-brand-scope')).toBe(true)
    expect(el.hasAttribute('data-vfk-radius-scope')).toBe(true)
    expect(readCssVar(el, '--colorNeutralBackground1')).toBe('#14161a')
    expect(readCssVar(el, '--colorBrandBackground')).toBe(accentBrand[70])
    expect(readCssVar(el, '--borderRadiusMedium')).toBe('0')

    await wrapper.setProps({ neutral: pairedNeutral })
    await nextTick()
    expect(el.hasAttribute('data-vfk-neutral-scope')).toBe(true)
    expect(document.head.querySelector('style[data-vfk-neutral-tokens="scoped"]')).not.toBeNull()

    wrapper.unmount()
    expect(el.hasAttribute('data-vfk-neutral-scope')).toBe(false)
    expect(document.head.querySelector('style[data-vfk-neutral-tokens="scoped"]')).toBeNull()
    expect(readCssVar(document.documentElement, '--colorNeutralBackground1')).toBe('#f5f6f8')
    expect(readCssVar(document.documentElement, '--colorBrandBackground')).toBe(sampleBrand[80])
    expect(readCssVar(document.documentElement, '--borderRadiusMedium')).toBe('2px')
  })

  it('无 document 环境下传入 target 调用 applyNeutralTokens 不抛出 ReferenceError', () => {
    const fakeTarget = {} as HTMLElement
    vi.stubGlobal('document', undefined)
    try {
      expect(() => applyNeutralTokens(pairedNeutral, 'light', fakeTarget)).not.toThrow()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
