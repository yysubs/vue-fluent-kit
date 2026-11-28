import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent } from 'vue'
import { VfkLink } from './index'

describe('VfkLink', () => {
  it('注册 fluent-link 并把 URL 属性落在内部原生 <a> 上', () => {
    expect(customElements.get('fluent-link')).toBeDefined()

    const wrapper = mount(VfkLink, {
      props: {
        href: 'https://example.com/docs',
        target: '_blank',
        rel: 'noopener noreferrer',
        download: 'manual.pdf',
      },
      slots: { default: '文档' },
    })

    const el = wrapper.find('fluent-link')
    expect(el.exists()).toBe(true)
    // 宿主只保留空值 href（保住官方链接样式并停用官方代理导航），URL 属性在原生 <a> 上
    expect(el.attributes('href')).toBe('')
    expect(el.attributes('target')).toBeUndefined()
    expect(el.attributes('rel')).toBeUndefined()
    expect(el.attributes('download')).toBeUndefined()
    expect(el.text()).toBe('文档')

    const anchor = wrapper.find('a.vfk-link__anchor')
    expect(anchor.attributes('href')).toBe('https://example.com/docs')
    expect(anchor.attributes('target')).toBe('_blank')
    expect(anchor.attributes('rel')).toBe('noopener noreferrer')
    expect(anchor.attributes('download')).toBe('manual.pdf')
  })

  it('映射 appearance 与 inline，未传时不写入属性', () => {
    const wrapper = mount(VfkLink, {
      props: { href: '#', appearance: 'subtle', inline: true },
      slots: { default: '行内链接' },
    })

    const el = wrapper.find('fluent-link')
    expect(el.attributes('appearance')).toBe('subtle')
    expect(el.attributes('inline')).toBe('')

    const plain = mount(VfkLink, { props: { href: '#' }, slots: { default: '链接' } })
    expect(plain.find('fluent-link').attributes('appearance')).toBeUndefined()
    expect(plain.find('fluent-link').attributes('inline')).toBeUndefined()
  })

  it('渲染承载链接内容的原生 <a> 并同步完整原生属性', () => {
    const wrapper = mount(VfkLink, {
      props: {
        href: 'https://example.com/a',
        target: '_blank',
        rel: 'noopener',
        ping: 'https://example.com/ping',
        referrerpolicy: 'no-referrer',
      },
      slots: { default: '示例' },
    })

    const anchor = wrapper.find('fluent-link > a.vfk-link__anchor')
    expect(anchor.exists()).toBe(true)
    expect(anchor.attributes('href')).toBe('https://example.com/a')
    expect(anchor.attributes('target')).toBe('_blank')
    expect(anchor.attributes('rel')).toBe('noopener')
    expect(anchor.attributes('ping')).toBe('https://example.com/ping')
    expect(anchor.attributes('referrerpolicy')).toBe('no-referrer')
    expect(anchor.attributes('tabindex')).toBe('-1')
    expect(anchor.text()).toBe('示例')

    const noHref = mount(VfkLink, { slots: { default: '无地址' } })
    expect(noHref.find('a.vfk-link__anchor').exists()).toBe(false)
    expect(noHref.find('fluent-link').text()).toBe('无地址')
  })

  it('点击或键盘 Enter 激活只派发一次 click，且可被使用方 preventDefault 取消', async () => {
    let defaultPrevented = false
    const wrapper = mount(VfkLink, {
      props: {
        href: 'https://example.com',
        onClick: (event: MouseEvent) => {
          event.preventDefault()
          defaultPrevented = event.defaultPrevented
        },
      },
      slots: { default: '示例' },
    })

    await wrapper.find('a.vfk-link__anchor').trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
    expect(defaultPrevented).toBe(true)

    defaultPrevented = false
    await wrapper.find('fluent-link').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('click')).toHaveLength(2)
    expect(defaultPrevented).toBe(true)
  })

  it('点击继续冒泡到组件外层，外层委托可以捕获', async () => {
    const outerEvents: MouseEvent[] = []
    const wrapper = mount(
      defineComponent({
        components: { VfkLink },
        setup: () => ({ onOuterClick: (event: MouseEvent) => outerEvents.push(event) }),
        template: `
          <div class="outer" @click="onOuterClick">
            <VfkLink href="https://example.com">示例</VfkLink>
          </div>
        `,
      }),
    )

    await wrapper.find('a.vfk-link__anchor').trigger('click')

    expect(wrapper.findComponent(VfkLink).emitted('click')).toHaveLength(1)
    expect(outerEvents).toHaveLength(1)
    // 内部原生 <a> 位于 Light DOM，外层监听看到的 target 就是它本身
    expect(outerEvents[0].target).toBe(wrapper.find('a.vfk-link__anchor').element)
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
