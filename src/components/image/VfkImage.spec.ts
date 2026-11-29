import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { VfkImage } from './index'

describe('VfkImage', () => {
  it('注册 fluent-image，默认不写入任何外观属性并透传默认插槽', () => {
    expect(customElements.get('fluent-image')).toBeDefined()

    const wrapper = mount(VfkImage, { slots: { default: '<img class="sample" src="a.png" alt="示例" />' } })
    const el = wrapper.find('fluent-image')

    expect(el.exists()).toBe(true)
    expect(el.classes()).toContain('vfk-image')
    expect(el.classes()).not.toContain('vfk-image--block')
    for (const name of ['fit', 'shape', 'block', 'bordered', 'shadow']) {
      expect(el.attributes(name)).toBeUndefined()
    }
    expect(el.find(':scope > img.sample').exists()).toBe(true)
    expect((wrapper.vm.$.exposed as { el: { value: HTMLElement } }).el.value).toBe(el.element)
  })

  it('映射 fit、shape 与布尔外观属性', () => {
    const wrapper = mount(VfkImage, {
      props: { fit: 'cover', shape: 'rounded', block: true, bordered: true, shadow: true },
    })
    const el = wrapper.find('fluent-image')

    expect(el.attributes('fit')).toBe('cover')
    expect(el.attributes('shape')).toBe('rounded')
    expect(el.attributes('block')).toBe('')
    expect(el.attributes('bordered')).toBe('')
    expect(el.attributes('shadow')).toBe('')
    expect(el.classes()).toContain('vfk-image--block')
  })

  it('class 与 style 透传到宿主', () => {
    const wrapper = mount(VfkImage, { attrs: { class: 'custom', style: 'width: 160px' } })
    const el = wrapper.find('fluent-image')

    expect(el.classes()).toContain('custom')
    expect(el.attributes('style')).toContain('width: 160px')
  })
})
