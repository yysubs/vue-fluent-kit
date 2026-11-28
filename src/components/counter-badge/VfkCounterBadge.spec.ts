import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { VfkCounterBadge } from './index'

interface FluentCounterBadgeElement extends HTMLElement {
  count: number
  overflowCount: number
  showZero: boolean
  dot: boolean
  displayValue: string
}

describe('VfkCounterBadge', () => {
  it('注册 fluent-counter-badge 并映射外观、颜色、尺寸与形状', () => {
    expect(customElements.get('fluent-counter-badge')).toBeDefined()

    const wrapper = mount(VfkCounterBadge, {
      props: {
        count: 12,
        appearance: 'tint',
        color: 'danger',
        size: 'large',
        shape: 'rounded',
      },
    })

    const el = wrapper.find('fluent-counter-badge')
    expect(el.exists()).toBe(true)
    expect(el.attributes('count')).toBe('12')
    expect(el.attributes('appearance')).toBe('tint')
    expect(el.attributes('color')).toBe('danger')
    expect(el.attributes('size')).toBe('large')
    expect(el.attributes('shape')).toBe('rounded')
  })

  it('映射 count、overflowCount、showZero 与 dot，并按官方规则计算显示值', () => {
    const wrapper = mount(VfkCounterBadge, {
      props: { count: 5, overflowCount: 99, showZero: true, dot: true },
    })

    const el = wrapper.find('fluent-counter-badge').element as FluentCounterBadgeElement
    expect(el.count).toBe(5)
    expect(el.overflowCount).toBe(99)
    expect(el.showZero).toBe(true)
    expect(el.dot).toBe(true)
    expect(wrapper.find('fluent-counter-badge').attributes('show-zero')).toBe('')
    expect(wrapper.find('fluent-counter-badge').attributes('dot')).toBe('')
  })

  it('超过 overflowCount 时截断为「99+」，dot 模式不显示数字', async () => {
    const wrapper = mount(VfkCounterBadge, { props: { count: 150, overflowCount: 99 } })
    const el = wrapper.find('fluent-counter-badge').element as FluentCounterBadgeElement
    expect(el.displayValue).toBe('99+')

    const dotWrapper = mount(VfkCounterBadge, { props: { count: 3, dot: true } })
    const dotEl = dotWrapper.find('fluent-counter-badge').element as FluentCounterBadgeElement
    expect(dotEl.displayValue).toBe('')

    const zeroWrapper = mount(VfkCounterBadge, { props: { count: 0 } })
    const zeroEl = zeroWrapper.find('fluent-counter-badge').element as FluentCounterBadgeElement
    expect(zeroEl.displayValue).toBe('')
  })

  it('渲染 start 与 end 插槽', () => {
    const wrapper = mount(VfkCounterBadge, {
      props: { count: 2 },
      slots: {
        start: '<span class="badge-start">S</span>',
        end: '<span class="badge-end">E</span>',
      },
    })

    const el = wrapper.find('fluent-counter-badge')
    expect(el.find('[slot="start"] .badge-start').text()).toBe('S')
    expect(el.find('[slot="end"] .badge-end').text()).toBe('E')
  })
})
