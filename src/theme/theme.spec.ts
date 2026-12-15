import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import {
  applyBrandTokens,
  resetBrandTokens,
  setVfkTheme,
  useTheme,
  VfkThemeProvider,
  type BrandVariants,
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
      resetBrandTokens(host)
      host.remove()
    }
  }
  while (injectedStyles.length > 0) {
    injectedStyles.pop()?.remove()
  }
  resetBrandTokens()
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
