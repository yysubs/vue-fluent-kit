import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { VfkLabel } from './index'

interface FluentLabelElement extends HTMLElement {
  required: boolean
}

describe('VfkLabel', () => {
  it('注册 fluent-label 并映射 size、weight 与 disabled', () => {
    expect(customElements.get('fluent-label')).toBeDefined()

    const wrapper = mount(VfkLabel, {
      props: { size: 'large', weight: 'semibold', disabled: true },
      slots: { default: '收件人' },
    })

    const el = wrapper.find('fluent-label')
    expect(el.exists()).toBe(true)
    expect(el.attributes('size')).toBe('large')
    expect(el.attributes('weight')).toBe('semibold')
    expect(el.attributes('disabled')).toBe('')
    expect(el.text()).toBe('收件人')
  })

  it('required 映射为布尔属性并驱动官方星号', () => {
    const wrapper = mount(VfkLabel, {
      props: { required: true },
      slots: { default: '密码' },
    })

    const el = wrapper.find('fluent-label').element as FluentLabelElement
    expect(el.required).toBe(true)
    expect(wrapper.find('fluent-label').attributes('required')).toBe('')

    const optional = mount(VfkLabel, { slots: { default: '备注' } })
    expect(optional.find('fluent-label').attributes('required')).toBeUndefined()
  })

  it('默认 size 为 medium、weight 为 regular', () => {
    const wrapper = mount(VfkLabel, { slots: { default: '标题' } })

    const el = wrapper.find('fluent-label')
    expect(el.attributes('size')).toBe('medium')
    expect(el.attributes('weight')).toBe('regular')
    expect(el.attributes('disabled')).toBeUndefined()
  })
})
