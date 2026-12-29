import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { VfkButton, VfkFabGroup } from './index'

const componentsCss = readFileSync(resolve(process.cwd(), 'src/styles/components.css'), 'utf8')

const ICON_ONLY_SVG_NO_FILL_SELECTOR =
  ':is(fluent-button, fluent-toggle-button, fluent-anchor-button, fluent-compound-button)[icon-only] > .vfk-slot-inline > svg:not([fill])'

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

describe('VfkButton', () => {
  it('注册 fluent-button 并正确映射默认属性', () => {
    expect(customElements.get('fluent-button')).toBeDefined()

    const wrapper = mount(VfkButton, {
      slots: { default: '提交' },
    })

    const el = wrapper.find('fluent-button')
    expect(el.exists()).toBe(true)
    expect(el.attributes('appearance')).toBeUndefined()
    expect(el.attributes('shape')).toBe('rounded')
    expect(el.attributes('size')).toBe('medium')
    expect((el.element as HTMLElement & { type?: string }).type).toBe('button')
    expect(el.text()).toBe('提交')
  })

  it('传递 appearance、shape、size 与 start/end 插槽', () => {
    const wrapper = mount(VfkButton, {
      props: {
        appearance: 'primary',
        shape: 'circular',
        size: 'large',
      },
      slots: {
        start: '<i class="icon-start">+</i>',
        default: '新建',
        end: '<i class="icon-end">→</i>',
      },
    })

    const el = wrapper.find('fluent-button')
    expect(el.attributes('appearance')).toBe('primary')
    expect(el.attributes('shape')).toBe('circular')
    expect(el.attributes('size')).toBe('large')
    expect(el.find('[slot="start"] .icon-start').exists()).toBe(true)
    expect(el.find('[slot="end"] .icon-end').exists()).toBe(true)
    expect(el.attributes('icon-only')).toBeUndefined()
  })

  it('仅有图标插槽时自动标记 icon-only', () => {
    const wrapper = mount(VfkButton, {
      slots: {
        start: '<svg />',
      },
    })

    expect(wrapper.find('fluent-button').attributes('icon-only')).toBe('')
  })

  it('正常状态触发 click，disabled 或 disabledFocusable 时拦截 click', async () => {
    const enabled = mount(VfkButton, { slots: { default: '点我' } })
    await enabled.find('fluent-button').trigger('click')
    expect(enabled.emitted('click')).toHaveLength(1)

    const disabled = mount(VfkButton, {
      props: { disabled: true },
      slots: { default: '禁用' },
    })
    expect(disabled.find('fluent-button').attributes('disabled')).toBe('')
    await disabled.find('fluent-button').trigger('click')
    expect(disabled.emitted('click')).toBeUndefined()

    await enabled.setProps({ disabled: true })
    expect(enabled.find('fluent-button').attributes('disabled')).toBe('')
    await enabled.find('fluent-button').trigger('click')
    expect(enabled.emitted('click')).toHaveLength(1)

    const focusableDisabled = mount(VfkButton, {
      props: { disabledFocusable: true },
      slots: { default: '可聚焦禁用' },
    })
    expect(focusableDisabled.find('fluent-button').attributes('disabled-focusable')).toBe('')
    await focusableDisabled.find('fluent-button').trigger('click')
    expect(focusableDisabled.emitted('click')).toBeUndefined()
  })

  it('仅图标模式传入描边图标（fill="none"）时保留尺寸控制且不覆盖 fill 为 currentColor', async () => {
    injectComponentsStyle()

    const wrapper = mount(VfkButton, {
      attachTo: document.body,
      slots: {
        start: '<svg fill="none" stroke="currentColor" viewBox="0 0 20 20"><path d="M4 10h12" /></svg>',
      },
    })
    mountedWrappers.push(wrapper)

    const button = wrapper.find('fluent-button')
    expect(button.attributes('icon-only')).toBe('')

    const svg = wrapper.find('svg').element as SVGElement
    expect(svg.matches(ICON_ONLY_SVG_NO_FILL_SELECTOR)).toBe(false)
    expect(getComputedStyle(svg).width).toBe('20px')
    expect(getComputedStyle(svg).height).toBe('20px')
    expect(getComputedStyle(svg).fill.toLowerCase()).not.toBe('currentcolor')

    await wrapper.setProps({ size: 'large' })
    expect(button.attributes('size')).toBe('large')
    expect(getComputedStyle(svg).width).toBe('24px')
    expect(getComputedStyle(svg).height).toBe('24px')
    expect(getComputedStyle(svg).fill.toLowerCase()).not.toBe('currentcolor')
  })

  it('仅图标模式传入未声明 fill 的图标时仍赋予 currentColor 与 20px 尺寸', () => {
    injectComponentsStyle()

    const wrapper = mount(VfkButton, {
      attachTo: document.body,
      slots: {
        start: '<svg viewBox="0 0 20 20"><path d="M4 10h12" /></svg>',
      },
    })
    mountedWrappers.push(wrapper)

    const button = wrapper.find('fluent-button')
    expect(button.attributes('icon-only')).toBe('')

    const svg = wrapper.find('svg').element as SVGElement
    expect(svg.matches(ICON_ONLY_SVG_NO_FILL_SELECTOR)).toBe(true)
    expect(getComputedStyle(svg).width).toBe('20px')
    expect(getComputedStyle(svg).height).toBe('20px')
    expect(getComputedStyle(svg).fill.toLowerCase()).toBe('currentcolor')
  })

  it('tone="danger" 与 tone="success" 映射语义类名与 data-vfk-tone，默认 neutral 不输出', async () => {
    const wrapper = mount(VfkButton, { slots: { default: '操作' } })
    const el = wrapper.find('fluent-button')
    expect(el.attributes('data-vfk-tone')).toBeUndefined()
    expect(el.classes()).not.toContain('vfk-button--danger')
    expect(el.classes()).not.toContain('vfk-button--success')

    await wrapper.setProps({ tone: 'danger' })
    expect(el.attributes('data-vfk-tone')).toBe('danger')
    expect(el.classes()).toContain('vfk-button--danger')

    await wrapper.setProps({ tone: 'success' })
    expect(el.attributes('data-vfk-tone')).toBe('success')
    expect(el.classes()).toContain('vfk-button--success')
    expect(el.classes()).not.toContain('vfk-button--danger')
  })

  it('loading 状态展示指示器、保留语义配色、拦截点击并降级 submit 类型', async () => {
    const wrapper = mount(VfkButton, {
      props: { appearance: 'primary', tone: 'danger', type: 'submit', loading: true },
      slots: {
        start: '<i class="orig-start">+</i>',
        default: '提交中',
      },
    })

    const el = wrapper.find('fluent-button')
    expect(el.classes()).toContain('vfk-button--loading')
    expect(el.attributes('data-vfk-loading')).toBe('')
    expect(el.attributes('aria-busy')).toBe('true')
    expect(el.attributes('aria-disabled')).toBe('true')
    expect(el.attributes('disabled')).toBeUndefined()
    expect(el.attributes('disabled-focusable')).toBeUndefined()
    expect(el.attributes('type')).toBe('button')
    expect(el.find('.vfk-button__spinner-ring').exists()).toBe(true)
    expect(el.find('.orig-start').exists()).toBe(false)

    await el.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()

    await wrapper.setProps({ loading: false })
    expect(el.attributes('data-vfk-loading')).toBeUndefined()
    expect(el.attributes('aria-busy')).toBeUndefined()
    expect(el.attributes('aria-disabled')).toBeUndefined()
    expect(el.attributes('type')).toBe('submit')
    expect(el.find('.vfk-button__spinner-ring').exists()).toBe(false)
    expect(el.find('.orig-start').exists()).toBe(true)

    await el.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('仅图标 loading 态自动标记 icon-only、隐藏 #end 并回退 loadingLabel 无障碍名称', async () => {
    const autoLabel = mount(VfkButton, {
      props: { loading: true },
      slots: { end: '<i class="orig-end">→</i>' },
    })
    const autoEl = autoLabel.find('fluent-button')
    expect(autoEl.attributes('icon-only')).toBe('')
    expect(autoEl.find('.orig-end').exists()).toBe(false)
    expect(autoEl.attributes('aria-label')).toBe('加载中')

    await autoLabel.setProps({ loadingLabel: '正在保存' })
    expect(autoEl.attributes('aria-label')).toBe('正在保存')

    const explicitLabel = mount(VfkButton, {
      props: { loading: true },
      attrs: { 'aria-label': '刷新列表' },
    })
    expect(explicitLabel.find('fluent-button').attributes('aria-label')).toBe('刷新列表')
  })

  it('loading 指针样式仅在非禁用态生效，不覆盖 disabled 与 disabledFocusable', async () => {
    injectComponentsStyle()

    const wrapper = mount(VfkButton, {
      attachTo: document.body,
      props: { loading: true },
      slots: { default: '提交中' },
    })
    mountedWrappers.push(wrapper)

    const el = wrapper.find('fluent-button').element as HTMLElement
    expect(getComputedStyle(el).cursor).toBe('progress')

    await wrapper.setProps({ disabled: true })
    expect(getComputedStyle(el).cursor).not.toBe('progress')

    await wrapper.setProps({ disabled: false, disabledFocusable: true })
    expect(getComputedStyle(el).cursor).not.toBe('progress')
  })
})

describe('VfkFabGroup', () => {
  it('默认渲染右下角纵向 fixed 按钮组并暴露根元素', () => {
    const wrapper = mount(VfkFabGroup, {
      slots: { default: '<span class="fab-child">动作</span>' },
    })

    const group = wrapper.find('.vfk-fab-group')
    expect(group.exists()).toBe(true)
    expect(group.attributes('role')).toBe('group')
    expect(group.attributes('aria-label')).toBe('快捷操作')
    expect(group.classes()).toContain('vfk-fab-group--bottom-end')
    expect(group.classes()).toContain('vfk-fab-group--column')
    expect(group.classes()).toContain('vfk-fab-group--fixed')
    expect(group.find('.fab-child').text()).toBe('动作')

    const expose = wrapper.vm.$.exposed as { el: { value: HTMLElement | null } }
    expect(expose.el.value).toBe(group.element)
  })

  it('支持自定义角落、方向、偏移量优先级、局部定位与无障碍名称', () => {
    const wrapper = mount(VfkFabGroup, {
      props: {
        position: 'top-start',
        direction: 'row',
        offset: '16px',
        offsetX: '32px',
        fixed: false,
        ariaLabel: '工具悬浮组',
      },
    })

    const group = wrapper.find('.vfk-fab-group')
    expect(group.attributes('aria-label')).toBe('工具悬浮组')
    expect(group.classes()).toContain('vfk-fab-group--top-start')
    expect(group.classes()).toContain('vfk-fab-group--row')
    expect(group.classes()).not.toContain('vfk-fab-group--fixed')
    expect(group.attributes('style')).toContain('--vfk-fab-offset-x: 32px')
    expect(group.attributes('style')).toContain('--vfk-fab-offset-y: 16px')
  })
})
