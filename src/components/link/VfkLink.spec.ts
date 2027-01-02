import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent } from 'vue'
import { VfkLink } from './index'

describe('VfkLink', () => {
  it('注册 fluent-link 并把 URL 属性直接转发到宿主，不再渲染 Light DOM <a>', () => {
    expect(customElements.get('fluent-link')).toBeDefined()

    const wrapper = mount(VfkLink, {
      props: {
        href: 'https://example.com/docs',
        target: '_blank',
        rel: 'noopener noreferrer',
        download: 'manual.pdf',
        hreflang: 'zh-CN',
        type: 'application/pdf',
        ping: 'https://example.com/ping',
        referrerpolicy: 'no-referrer',
      },
      slots: { default: '文档' },
    })

    const el = wrapper.find('fluent-link')
    expect(el.exists()).toBe(true)
    expect(el.attributes('href')).toBe('https://example.com/docs')
    expect(el.attributes('target')).toBe('_blank')
    expect(el.attributes('rel')).toBe('noopener noreferrer')
    expect(el.attributes('download')).toBe('manual.pdf')
    expect(el.attributes('hreflang')).toBe('zh-CN')
    expect(el.attributes('type')).toBe('application/pdf')
    expect(el.attributes('ping')).toBe('https://example.com/ping')
    expect(el.attributes('referrerpolicy')).toBe('no-referrer')
    expect(el.find('a').exists()).toBe(false)
    expect(el.text()).toBe('文档')
  })

  it('映射 appearance 与 inline，未传 href 或外观时不写入对应属性', () => {
    const wrapper = mount(VfkLink, {
      props: { href: '#', appearance: 'subtle', inline: true },
      slots: { default: '行内链接' },
    })

    const el = wrapper.find('fluent-link')
    expect(el.attributes('appearance')).toBe('subtle')
    expect(el.attributes('inline')).toBe('')

    const plain = mount(VfkLink, { slots: { default: '无地址' } })
    expect(plain.find('fluent-link').attributes('href')).toBeUndefined()
    expect(plain.find('fluent-link').attributes('appearance')).toBeUndefined()
    expect(plain.find('fluent-link').attributes('inline')).toBeUndefined()
    expect(plain.find('fluent-link').text()).toBe('无地址')
  })

  it('点击与宿主 click() 仅派发一次 click，且可被使用方 preventDefault 取消', async () => {
    let defaultPrevented = false
    const wrapper = mount(VfkLink, {
      props: {
        href: '#docs',
        onClick: (event: MouseEvent) => {
          event.preventDefault()
          defaultPrevented = event.defaultPrevented
        },
      },
      slots: { default: '示例' },
    })

    const el = wrapper.find('fluent-link')
    await el.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
    expect(defaultPrevented).toBe(true)

    defaultPrevented = false
    ;(el.element as HTMLElement).click()
    expect(wrapper.emitted('click')).toHaveLength(2)
    expect(defaultPrevented).toBe(true)
  })

  it('点击继续冒泡到组件外层，外层委托收到的 target 为宿主元素', async () => {
    const outerEvents: MouseEvent[] = []
    const wrapper = mount(
      defineComponent({
        components: { VfkLink },
        setup: () => ({ onOuterClick: (event: MouseEvent) => outerEvents.push(event) }),
        template: `
          <div class="outer" @click="onOuterClick">
            <VfkLink href="#docs">示例</VfkLink>
          </div>
        `,
      }),
    )

    const el = wrapper.find('fluent-link')
    await el.trigger('click')

    expect(wrapper.findComponent(VfkLink).emitted('click')).toHaveLength(1)
    expect(outerEvents).toHaveLength(1)
    expect(outerEvents[0].target).toBe(el.element)
  })

  it('渲染 start 与 end 图标插槽并透出 el', () => {
    const wrapper = mount(VfkLink, {
      props: { href: '#' },
      slots: {
        default: '外链',
        start: '<span class="link-start">S</span>',
        end: '<span class="link-end">E</span>',
      },
    })

    const el = wrapper.find('fluent-link')
    expect(el.find('.vfk-link__icon--start .link-start').text()).toBe('S')
    expect(el.find('.vfk-link__icon--end .link-end').text()).toBe('E')
    expect((wrapper.vm as unknown as { el: HTMLElement | null }).el).toBe(el.element)
  })
})
