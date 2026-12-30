import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { VfkProgressBar } from './index'

describe('VfkProgressBar', () => {
  it('注册 fluent-progress-bar 并映射 value、min、max、厚度与形状', () => {
    expect(customElements.get('fluent-progress-bar')).toBeDefined()

    const wrapper = mount(VfkProgressBar, {
      props: { value: 42, min: 0, max: 200, thickness: 'large', shape: 'square' },
    })

    const el = wrapper.find('fluent-progress-bar')
    expect(el.exists()).toBe(true)
    expect(el.attributes('value')).toBe('42')
    expect(el.attributes('min')).toBe('0')
    expect(el.attributes('max')).toBe('200')
    expect(el.attributes('thickness')).toBe('large')
    expect(el.attributes('shape')).toBe('square')
  })

  it('不传 value 时为不确定进度，不写入 value 属性', () => {
    const wrapper = mount(VfkProgressBar)

    const el = wrapper.find('fluent-progress-bar')
    expect(el.attributes('value')).toBeUndefined()
    expect(el.attributes('thickness')).toBe('medium')
    expect(el.attributes('shape')).toBe('rounded')
  })

  it('value 变为 0 时保留 value="0" 属性，仍按确定进度渲染', () => {
    const wrapper = mount(VfkProgressBar, { props: { value: 0 } })

    const el = wrapper.find('fluent-progress-bar')
    expect(el.attributes('value')).toBe('0')
  })

  it('映射 validationState 到官方 validation-state', () => {
    const wrapper = mount(VfkProgressBar, {
      props: { value: 80, validationState: 'warning' },
    })

    expect(wrapper.find('fluent-progress-bar').attributes('validation-state')).toBe('warning')
  })

  it('medium 与 large 均携带 vfk-progress-bar 类名，不附加 extra-large 修饰类', () => {
    const medium = mount(VfkProgressBar, { props: { thickness: 'medium' } })
    const mediumEl = medium.find('fluent-progress-bar')
    expect(mediumEl.classes()).toContain('vfk-progress-bar')
    expect(mediumEl.classes()).not.toContain('vfk-progress-bar--extra-large')
    expect(mediumEl.attributes('thickness')).toBe('medium')

    const large = mount(VfkProgressBar, { props: { thickness: 'large' } })
    const largeEl = large.find('fluent-progress-bar')
    expect(largeEl.classes()).toContain('vfk-progress-bar')
    expect(largeEl.classes()).not.toContain('vfk-progress-bar--extra-large')
    expect(largeEl.attributes('thickness')).toBe('large')
  })

  it('thickness 为 extra-large 时渲染修饰类并将原生 thickness 属性回落为 large', () => {
    const wrapper = mount(VfkProgressBar, {
      props: { value: 60, thickness: 'extra-large' },
    })

    const el = wrapper.find('fluent-progress-bar')
    expect(el.classes()).toContain('vfk-progress-bar')
    expect(el.classes()).toContain('vfk-progress-bar--extra-large')
    expect(el.attributes('thickness')).toBe('large')
  })
})
