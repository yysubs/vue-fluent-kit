import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { VfkRatingDisplay } from './index'

describe('VfkRatingDisplay', () => {
  it('注册 fluent-rating-display 并默认使用 marigold、medium 与满分 5', () => {
    expect(customElements.get('fluent-rating-display')).toBeDefined()

    const wrapper = mount(VfkRatingDisplay)
    const el = wrapper.find('fluent-rating-display')

    expect(el.exists()).toBe(true)
    expect(el.attributes('max')).toBe('5')
    expect(el.attributes('color')).toBe('marigold')
    expect(el.attributes('size')).toBe('medium')
    expect(el.attributes('value')).toBeUndefined()
    expect(el.attributes('count')).toBeUndefined()
    expect(el.attributes('compact')).toBeUndefined()
    expect(el.element.children).toHaveLength(0)
    expect((wrapper.vm.$.exposed as { el: { value: HTMLElement } }).el.value).toBe(el.element)
  })

  it('映射 value、max、count、颜色、尺寸与 compact', () => {
    const wrapper = mount(VfkRatingDisplay, {
      props: { value: 4.5, max: 10, count: 1234, color: 'brand', size: 'large', compact: true },
    })
    const el = wrapper.find('fluent-rating-display')

    expect(el.attributes('value')).toBe('4.5')
    expect(el.attributes('max')).toBe('10')
    expect(el.attributes('count')).toBe('1234')
    expect(el.attributes('color')).toBe('brand')
    expect(el.attributes('size')).toBe('large')
    expect(el.attributes('compact')).toBe('')
  })

  it('icon 插槽内容包裹在带 slot 的 svg 内，value 与 count 插槽落到对应插槽', () => {
    const wrapper = mount(VfkRatingDisplay, {
      attrs: { 'aria-label': '评分 4.5，满分 5' },
      slots: {
        icon: '<path d="M10 10 10 10"></path>',
        value: '<b class="custom-value">4.5</b>',
        count: '<b class="custom-count">(1,234)</b>',
      },
    })

    const el = wrapper.find('fluent-rating-display')
    expect(el.attributes('aria-label')).toBe('评分 4.5，满分 5')
    expect(el.find('svg[slot="icon"] > path').exists()).toBe(true)
    expect(el.find('svg[slot="icon"]').attributes('viewBox')).toBe('0 0 20 20')
    expect(el.find('[slot="value"] .custom-value').exists()).toBe(true)
    expect(el.find('[slot="count"] .custom-count').exists()).toBe(true)
  })
})
