import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { VfkAnchorButton } from './index'

/** 获取链接激活触发目标（存在 Light DOM 代理 <a> 时取该代理，否则取宿主元素） */
function getAnchorActivationTarget(host: HTMLElement): HTMLElement {
  return (host.querySelector(':scope > a') as HTMLAnchorElement | null) ?? host
}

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

  it('用户点击只派发一次 click，官方代理链接补发的事件不重复派发也不冒泡到父级', async () => {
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

    await el.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
    expect(parentClicks).toHaveLength(1)

    document.body.removeEventListener('click', listener)
    wrapper.unmount()
  })

  it('内部内容阻止冒泡后，后续 Enter 激活仍能派发 click', async () => {
    const wrapper = mount(VfkAnchorButton, {
      attachTo: document.body,
      props: { href: '#docs' },
      slots: { default: '<span class="inner" @click.stop>查看文档</span>' },
    })
    const el = wrapper.find('fluent-anchor-button')

    el.find('.inner').trigger('click')
    await Promise.resolve()
    expect(wrapper.emitted('click')).toBeUndefined()

    getAnchorActivationTarget(el.element as HTMLElement).click()
    expect(wrapper.emitted('click')).toHaveLength(1)

    wrapper.unmount()
  })

  it('Enter 激活经由代理链接触发时正常派发 click', async () => {
    const wrapper = mount(VfkAnchorButton, {
      attachTo: document.body,
      props: { href: '#docs' },
      slots: { default: '查看文档' },
    })
    const el = wrapper.find('fluent-anchor-button')
    const target = getAnchorActivationTarget(el.element as HTMLElement)
    expect(target.getAttribute('href')).toBe('#docs')

    target.click()
    expect(wrapper.emitted('click')).toHaveLength(1)

    wrapper.unmount()
  })

  it('暴露 focus 与 blur', () => {
    const wrapper = mount(VfkAnchorButton, { attachTo: document.body, slots: { default: '链接' } })
    const exposed = wrapper.vm.$.exposed as { focus: () => void; blur: () => void }

    expect(typeof exposed.focus).toBe('function')
    expect(typeof exposed.blur).toBe('function')

    wrapper.unmount()
  })
})
