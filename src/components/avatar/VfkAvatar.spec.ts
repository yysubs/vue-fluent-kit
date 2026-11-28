import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { VfkAvatar } from './index'

interface FluentAvatarElement extends HTMLElement {
  name?: string
  initials?: string
  size?: number
  color?: string
  colorId?: string
}

describe('VfkAvatar', () => {
  it('注册 fluent-avatar 并映射 name、initials、size、color 与 shape', () => {
    expect(customElements.get('fluent-avatar')).toBeDefined()

    const wrapper = mount(VfkAvatar, {
      props: {
        name: 'Ada Lovelace',
        initials: 'AL',
        size: 48,
        color: 'colorful',
        colorId: 'purple',
        shape: 'square',
        active: 'active',
        appearance: 'ring',
      },
    })

    const el = wrapper.find('fluent-avatar')
    expect(el.exists()).toBe(true)
    expect(el.attributes('name')).toBe('Ada Lovelace')
    expect(el.attributes('initials')).toBe('AL')
    expect(el.attributes('size')).toBe('48')
    expect(el.attributes('color')).toBe('colorful')
    expect(el.attributes('color-id')).toBe('purple')
    expect(el.attributes('shape')).toBe('square')
    expect(el.attributes('active')).toBe('active')
    expect(el.attributes('appearance')).toBe('ring')

    const element = el.element as FluentAvatarElement
    expect(element.size).toBe(48)
    expect(element.color).toBe('colorful')
    expect(element.colorId).toBe('purple')
  })

  it('传入 src 时渲染图片并使用 name 作为替代文字', () => {
    const wrapper = mount(VfkAvatar, {
      props: { src: 'https://example.com/a.png', name: 'Ada Lovelace' },
    })

    const img = wrapper.find('fluent-avatar img')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('https://example.com/a.png')
    expect(img.attributes('alt')).toBe('Ada Lovelace')
  })

  it('默认插槽内容优先于 src', () => {
    const wrapper = mount(VfkAvatar, {
      props: { src: 'https://example.com/a.png' },
      slots: { default: '<span class="custom-avatar">AL</span>' },
    })

    expect(wrapper.find('fluent-avatar img').exists()).toBe(false)
    expect(wrapper.find('.custom-avatar').text()).toBe('AL')
  })

  it('渲染 badge 角标插槽，未传时不渲染', () => {
    const wrapper = mount(VfkAvatar, {
      props: { name: 'Ada' },
      slots: { badge: '<span class="presence">在线</span>' },
    })

    expect(wrapper.find('[slot="badge"] .presence').text()).toBe('在线')

    const plain = mount(VfkAvatar, { props: { name: 'Ada' } })
    expect(plain.find('[slot="badge"]').exists()).toBe(false)
  })
})

describe('VfkAvatar 中文首字母', () => {
  it('中文姓名自动取第一个汉字作为首字母', () => {
    const wrapper = mount(VfkAvatar, { props: { name: '张伟' } })

    expect(wrapper.find('fluent-avatar').attributes('initials')).toBe('张')
  })

  it('中英混排时取名称里第一个中日韩字符', () => {
    const wrapper = mount(VfkAvatar, { props: { name: 'Ada 张伟' } })

    expect(wrapper.find('fluent-avatar').attributes('initials')).toBe('张')
  })

  it('拉丁字母姓名不写 initials，交回官方规则', () => {
    const wrapper = mount(VfkAvatar, { props: { name: 'Ada Lovelace' } })

    expect(wrapper.find('fluent-avatar').attributes('initials')).toBeUndefined()
  })

  it('显式 initials 优先于自动结果', () => {
    const wrapper = mount(VfkAvatar, { props: { name: '张伟', initials: 'ZW' } })

    expect(wrapper.find('fluent-avatar').attributes('initials')).toBe('ZW')
  })
})
