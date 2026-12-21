import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import { VfkMessageBar } from './index'

const mountedWrappers: VueWrapper[] = []

function mountAttached(component: Parameters<typeof mount>[0]) {
  const wrapper = mount(component, { attachTo: document.body })
  mountedWrappers.push(wrapper)
  return wrapper
}

afterEach(() => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount()
  }
})

describe('VfkMessageBar', () => {
  it('注册 fluent-message-bar 并映射 intent、layout 与 shape', () => {
    expect(customElements.get('fluent-message-bar')).toBeDefined()

    const wrapper = mount(VfkMessageBar, {
      props: { intent: 'warning', layout: 'multiline', shape: 'square' },
      slots: { default: '磁盘空间不足' },
    })

    const el = wrapper.find('fluent-message-bar')
    expect(el.exists()).toBe(true)
    expect(el.attributes('intent')).toBe('warning')
    expect(el.attributes('layout')).toBe('multiline')
    expect(el.attributes('shape')).toBe('square')
    expect(el.text()).toContain('磁盘空间不足')
  })

  it('默认按 intent 渲染内置状态图标，icon 关闭后不再渲染', () => {
    const wrapper = mount(VfkMessageBar, {
      props: { intent: 'success' },
      slots: { default: '已保存' },
    })

    const icon = wrapper.find('[slot="icon"]')
    expect(icon.exists()).toBe(true)
    expect(icon.find('svg').exists()).toBe(true)
    expect(icon.attributes('style')).toContain('--colorPaletteGreenForeground1')

    const plain = mount(VfkMessageBar, { props: { icon: false }, slots: { default: '普通提示' } })
    expect(plain.find('[slot="icon"]').exists()).toBe(false)
  })

  it('dismissible 时渲染内置关闭按钮，点击后派发 dismiss 事件', async () => {
    const wrapper = mount(VfkMessageBar, {
      attachTo: document.body,
      props: { dismissible: true, dismissLabel: '关闭提示' },
      slots: { default: '可关闭提示' },
    })
    mountedWrappers.push(wrapper)

    const closeSlot = wrapper.find('[slot="dismiss"]')
    expect(closeSlot.exists()).toBe(true)

    const closeButton = closeSlot.find('fluent-button')
    expect(closeButton.attributes('aria-label')).toBe('关闭提示')

    await closeButton.trigger('click')
    await nextTick()

    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })

  it('默认不渲染关闭按钮，渲染 actions 插槽', () => {
    const wrapper = mount(VfkMessageBar, {
      slots: { default: '提示', actions: () => h('fluent-button', { class: 'retry' }, '重试') },
    })

    expect(wrapper.find('[slot="dismiss"]').exists()).toBe(false)
    expect(wrapper.find('[slot="actions"] .retry').text()).toBe('重试')
  })

  it('暴露 dismiss() 命令式关闭，同样透出 dismiss 事件', async () => {
    const wrapper = mount(VfkMessageBar, {
      attachTo: document.body,
      slots: { default: '提示' },
    })
    mountedWrappers.push(wrapper)

    const instance = wrapper.vm as unknown as { dismiss: () => void }
    instance.dismiss()
    await nextTick()

    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })
})
