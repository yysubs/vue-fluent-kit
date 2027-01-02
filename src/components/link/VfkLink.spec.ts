import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkTooltip } from '../tooltip'
import { VfkLink } from './index'

const mountedWrappers: VueWrapper[] = []

afterEach(() => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount()
  }
})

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

  it('将标准 aria-* 映射为 control-aria-* 并保留宿主属性', () => {
    const wrapper = mount(VfkLink, {
      attachTo: document.body,
      props: { href: 'https://example.com/docs' },
      attrs: {
        id: 'docs-link',
        class: 'custom-link',
        style: 'color: rgb(4, 5, 6);',
        'aria-hidden': 'true',
        'data-testid': 'doc-anchor',
        'aria-label': '文档',
        'aria-current': 'page',
        'aria-describedby': 'hint-id',
        'aria-labelledby': 'title-id',
      },
      slots: { default: '文档' },
    })
    mountedWrappers.push(wrapper)

    const el = wrapper.find('fluent-link')
    expect(el.attributes('control-aria-label')).toBe('文档')
    expect(el.attributes('control-aria-current')).toBe('page')
    expect(el.attributes('control-aria-describedby')).toBe('hint-id')
    expect(el.attributes('control-aria-labelledby')).toBe('title-id')

    expect(el.attributes('aria-label')).toBeUndefined()
    expect(el.attributes('aria-current')).toBeUndefined()
    expect(el.attributes('aria-describedby')).toBeUndefined()
    expect(el.attributes('aria-labelledby')).toBeUndefined()

    expect(el.attributes('id')).toBe('docs-link')
    expect(el.classes()).toContain('custom-link')
    expect((el.element as HTMLElement).style.color).toBe('rgb(4, 5, 6)')
    expect(el.attributes('aria-hidden')).toBe('true')
    expect(el.attributes('data-testid')).toBe('doc-anchor')
  })

  it('显式传入 control-aria-label 时优先于 aria-label，并移除宿主 aria-label', () => {
    const wrapper = mount(VfkLink, {
      attachTo: document.body,
      props: { href: '#docs' },
      attrs: {
        'aria-label': '备用名称',
        'control-aria-label': '显式名称',
      },
      slots: { default: '文档' },
    })
    mountedWrappers.push(wrapper)

    const el = wrapper.find('fluent-link')
    expect(el.attributes('control-aria-label')).toBe('显式名称')
    expect(el.attributes('aria-label')).toBeUndefined()
  })

  it('动态更新 aria-label 时同步更新与清除 control-aria-label', async () => {
    const label = ref<string | undefined>('初始名称')
    const wrapper = mount(
      defineComponent({
        components: { VfkLink },
        setup: () => ({ label }),
        template: '<VfkLink href="#docs" :aria-label="label">文档</VfkLink>',
      }),
      { attachTo: document.body },
    )
    mountedWrappers.push(wrapper)

    const el = wrapper.find('fluent-link')
    expect(el.attributes('control-aria-label')).toBe('初始名称')
    expect(el.attributes('aria-label')).toBeUndefined()

    label.value = '更新名称'
    await nextTick()
    expect(el.attributes('control-aria-label')).toBe('更新名称')
    expect(el.attributes('aria-label')).toBeUndefined()

    label.value = undefined
    await nextTick()
    expect(el.attributes('control-aria-label')).toBeUndefined()
    expect(el.attributes('aria-label')).toBeUndefined()
  })

  it('被 VfkTooltip 包裹时仍注入宿主 id、映射 control-aria-label 并关联 ariaDescribedByElements', async () => {
    const wrapper = mount(
      defineComponent({
        components: { VfkLink, VfkTooltip },
        template: `
          <VfkTooltip text="打开文档">
            <VfkLink href="#docs" aria-label="文档">文档</VfkLink>
          </VfkTooltip>
        `,
      }),
      { attachTo: document.body },
    )
    mountedWrappers.push(wrapper)
    await nextTick()

    const el = wrapper.find('fluent-link')
    const tooltip = wrapper.find('fluent-tooltip')
    const hostId = el.attributes('id')
    expect(hostId).toBeTruthy()
    expect(tooltip.attributes('anchor')).toBe(hostId)
    expect(el.attributes('control-aria-label')).toBe('文档')
    expect(el.attributes('aria-label')).toBeUndefined()

    const host = el.element as HTMLElement & {
      control?: Element & { ariaDescribedByElements?: readonly Element[] | null }
      ariaDescribedByElements?: readonly Element[] | null
    }
    const target = host.control ?? host
    expect(Array.isArray(target.ariaDescribedByElements)).toBe(true)
    expect(target.ariaDescribedByElements).toContain(tooltip.element)
  })
})
