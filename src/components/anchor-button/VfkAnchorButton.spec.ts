import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { VfkAnchorButton } from './index'

const componentsCss = readFileSync(resolve(process.cwd(), 'src/styles/components.css'), 'utf8')
const mountedWrappers: VueWrapper[] = []
const injectedStyles: HTMLStyleElement[] = []

function injectComponentsStyle(): void {
  const style = document.createElement('style')
  style.textContent = componentsCss
  document.head.appendChild(style)
  injectedStyles.push(style)
}

afterEach(() => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount()
  }
  while (injectedStyles.length > 0) {
    injectedStyles.pop()?.remove()
  }
})

describe('VfkAnchorButton', () => {
  it('注册 fluent-anchor-button 并正确映射默认属性', () => {
    expect(customElements.get('fluent-anchor-button')).toBeDefined()

    const wrapper = mount(VfkAnchorButton, { slots: { default: '查看文档' } })
    const el = wrapper.find('fluent-anchor-button')

    expect(el.exists()).toBe(true)
    expect(el.attributes('appearance')).toBeUndefined()
    expect(el.attributes('shape')).toBe('rounded')
    expect(el.attributes('size')).toBe('medium')
    expect(el.attributes('href')).toBeUndefined()
    expect(el.text()).toBe('查看文档')
    expect((wrapper.vm.$.exposed as { el: { value: HTMLElement } }).el.value).toBe(el.element)
  })

  it('映射 href、target、rel 等链接属性与外观、尺寸、插槽', () => {
    const wrapper = mount(VfkAnchorButton, {
      props: {
        href: 'https://example.com/docs',
        target: '_blank',
        rel: 'noopener noreferrer',
        download: 'report.pdf',
        hreflang: 'en',
        type: 'text/html',
        ping: 'https://example.com/track',
        referrerpolicy: 'no-referrer',
        appearance: 'primary',
        size: 'large',
        shape: 'circular',
      },
      slots: {
        start: '<i class="icon-start">+</i>',
        default: '查看文档',
        end: '<i class="icon-end">→</i>',
      },
    })
    const el = wrapper.find('fluent-anchor-button')

    expect(el.attributes('href')).toBe('https://example.com/docs')
    expect(el.attributes('target')).toBe('_blank')
    expect(el.attributes('rel')).toBe('noopener noreferrer')
    expect(el.attributes('download')).toBe('report.pdf')
    expect(el.attributes('hreflang')).toBe('en')
    expect(el.attributes('type')).toBe('text/html')
    expect(el.attributes('ping')).toBe('https://example.com/track')
    expect(el.attributes('referrerpolicy')).toBe('no-referrer')
    expect(el.attributes('appearance')).toBe('primary')
    expect(el.attributes('size')).toBe('large')
    expect(el.attributes('shape')).toBe('circular')
    expect(el.find('[slot="start"] .icon-start').exists()).toBe(true)
    expect(el.find('[slot="end"] .icon-end').exists()).toBe(true)
    expect(el.attributes('icon-only')).toBeUndefined()
  })

  it('仅有图标插槽时自动标记 icon-only', () => {
    const wrapper = mount(VfkAnchorButton, { slots: { start: '<svg />' } })

    expect(wrapper.find('fluent-anchor-button').attributes('icon-only')).toBe('')
  })

  it('用户点击只派发一次 click，正常冒泡到父级，且不生成 Light DOM 代理 <a>', async () => {
    const parentClicks: Event[] = []
    document.body.addEventListener('click', listener)
    function listener(event: Event) {
      parentClicks.push(event)
    }

    const wrapper = mount(VfkAnchorButton, {
      attachTo: document.body,
      props: { href: '#docs' },
      slots: { default: '查看文档' },
    })
    const el = wrapper.find('fluent-anchor-button')
    expect(el.element.querySelector(':scope > a')).toBeNull()

    await el.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
    expect(parentClicks).toHaveLength(1)

    document.body.removeEventListener('click', listener)
    wrapper.unmount()
  })

  it('内部内容阻止冒泡后，后续宿主激活仍能派发 click', async () => {
    const wrapper = mount(VfkAnchorButton, {
      attachTo: document.body,
      props: { href: '#docs' },
      slots: { default: '<span class="inner" @click.stop>查看文档</span>' },
    })
    const el = wrapper.find('fluent-anchor-button')

    el.find('.inner').trigger('click')
    await Promise.resolve()
    expect(wrapper.emitted('click')).toBeUndefined()

    ;(el.element as HTMLElement).click()
    expect(wrapper.emitted('click')).toHaveLength(1)

    wrapper.unmount()
  })

  it('宿主 click() 仅派发一次 click，且支持通过 preventDefault 取消', async () => {
    let defaultPrevented = false
    const wrapper = mount(VfkAnchorButton, {
      attachTo: document.body,
      props: {
        href: '#docs',
        onClick: (event: MouseEvent) => {
          event.preventDefault()
          defaultPrevented = event.defaultPrevented
        },
      },
      slots: { default: '查看文档' },
    })
    const el = wrapper.find('fluent-anchor-button')
    expect(el.element.querySelector(':scope > a')).toBeNull()
    expect(el.attributes('href')).toBe('#docs')

    ;(el.element as HTMLElement).click()
    expect(wrapper.emitted('click')).toHaveLength(1)
    expect(defaultPrevented).toBe(true)

    wrapper.unmount()
  })

  it('暴露 focus 与 blur', () => {
    const wrapper = mount(VfkAnchorButton, { attachTo: document.body, slots: { default: '链接' } })
    const exposed = wrapper.vm.$.exposed as { focus: () => void; blur: () => void }

    expect(typeof exposed.focus).toBe('function')
    expect(typeof exposed.blur).toBe('function')

    wrapper.unmount()
  })

  it('仅传入 #end 图标插槽时自动标记 icon-only 并清除两侧间距', () => {
    injectComponentsStyle()

    const wrapper = mount(VfkAnchorButton, {
      attachTo: document.body,
      slots: {
        end: '<svg viewBox="0 0 20 20"><path d="M4 10h12" /></svg>',
      },
    })
    mountedWrappers.push(wrapper)

    const el = wrapper.find('fluent-anchor-button')
    expect(el.attributes('icon-only')).toBe('')

    const slotWrap = el.find('.vfk-slot-inline').element as HTMLElement
    const style = getComputedStyle(slotWrap)
    expect(style.marginInlineStart).toBe('0px')
    expect(style.marginInlineEnd).toBe('0px')
  })
})
