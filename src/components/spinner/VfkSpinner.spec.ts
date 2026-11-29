import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { VfkSpinner } from './index'

describe('VfkSpinner', () => {
  it('注册 fluent-spinner 并默认使用 medium 与 primary', () => {
    expect(customElements.get('fluent-spinner')).toBeDefined()

    const wrapper = mount(VfkSpinner)
    const el = wrapper.find('fluent-spinner')

    expect(el.exists()).toBe(true)
    expect(el.attributes('size')).toBe('medium')
    expect(el.attributes('appearance')).toBe('primary')
    expect(el.element.children).toHaveLength(0)
    expect((wrapper.vm.$.exposed as { el: { value: HTMLElement } }).el.value).toBe(el.element)
  })

  it('映射全部尺寸与 inverted 外观', () => {
    const sizes = ['tiny', 'extra-small', 'small', 'medium', 'large', 'extra-large', 'huge']
    for (const size of sizes) {
      const wrapper = mount(VfkSpinner, { props: { size: size as never, appearance: 'inverted' } })
      const el = wrapper.find('fluent-spinner')
      expect(el.attributes('size')).toBe(size)
      expect(el.attributes('appearance')).toBe('inverted')
    }
  })

  it('透传 aria-label 到宿主并支持 indicator 插槽', () => {
    const wrapper = mount(VfkSpinner, {
      attrs: { 'aria-label': '正在加载' },
      slots: { indicator: '<i class="custom-indicator"></i>' },
    })

    const el = wrapper.find('fluent-spinner')
    expect(el.attributes('aria-label')).toBe('正在加载')
    expect(el.find('[slot="indicator"] .custom-indicator').exists()).toBe(true)
  })
})
