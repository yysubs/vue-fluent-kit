import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import {
  VfkCard,
  VfkCardFooter,
  VfkCardHeader,
  VfkCardPreview,
} from './index'

describe('VfkCard', () => {
  it('默认使用 filled、medium，且非交互卡片不设置按钮语义', () => {
    const wrapper = mount(VfkCard)

    const root = wrapper.find('.vfk-card')
    expect(root.classes()).toEqual(
      expect.arrayContaining(['vfk-card--filled', 'vfk-card--medium']),
    )
    expect(root.attributes('role')).toBeUndefined()
    expect(root.attributes('tabindex')).toBeUndefined()
    expect(root.attributes('aria-disabled')).toBeUndefined()
    expect((wrapper.vm.$.exposed as { el: { value: HTMLElement } }).el.value).toBe(root.element)
  })

  it('映射外观、尺寸、选中与禁用状态', () => {
    const wrapper = mount(VfkCard, {
      props: {
        appearance: 'outline',
        size: 'large',
        selected: true,
        disabled: true,
      },
    })

    const root = wrapper.find('.vfk-card')
    expect(root.classes()).toEqual(
      expect.arrayContaining([
        'vfk-card--outline',
        'vfk-card--large',
        'vfk-card--selected',
        'vfk-card--disabled',
      ]),
    )
    expect(root.attributes('data-selected')).toBe('true')
    expect(root.attributes('aria-selected')).toBeUndefined()
  })

  it('selectionIndicator 映射指示条类名与方向，关闭时不附加相关类名', async () => {
    const wrapper = mount(VfkCard, {
      props: {
        selected: false,
        selectionIndicator: false,
      },
    })

    const root = wrapper.find('.vfk-card')
    expect(root.classes()).not.toContain('vfk-selection-indicator')
    expect(root.attributes('data-selected')).toBeUndefined()

    await wrapper.setProps({ selectionIndicator: true, selected: true })
    expect(root.classes()).toEqual(
      expect.arrayContaining(['vfk-selection-indicator', 'vfk-selection-indicator--left']),
    )
    expect(root.attributes('data-selected')).toBe('true')

    await wrapper.setProps({ selectionIndicator: 'right' })
    expect(root.classes()).toContain('vfk-selection-indicator--right')
    expect(root.classes()).not.toContain('vfk-selection-indicator--left')

    await wrapper.setProps({ selectionIndicator: 'bottom' })
    expect(root.classes()).toContain('vfk-selection-indicator--bottom')
    expect(root.classes()).not.toContain('vfk-selection-indicator--right')
  })

  it('可交互卡片暴露 button 角色与 Tab 焦点，禁用时移出 Tab 顺序', async () => {
    const wrapper = mount(VfkCard, { props: { interactive: true } })

    const root = wrapper.find('.vfk-card')
    expect(root.attributes('role')).toBe('button')
    expect(root.attributes('tabindex')).toBe('0')
    expect(root.classes()).toContain('vfk-card--interactive')

    await wrapper.setProps({ disabled: true })
    expect(root.attributes('aria-disabled')).toBe('true')
    expect(root.attributes('tabindex')).toBeUndefined()
  })

  it('Enter 与 Space 触发点击，禁用后不再触发', async () => {
    const onClick = vi.fn()
    const wrapper = mount(VfkCard, {
      props: { interactive: true },
      attrs: { onClick },
    })

    await wrapper.find('.vfk-card').trigger('keydown', { key: 'Enter' })
    expect(onClick).toHaveBeenCalledTimes(1)

    await wrapper.find('.vfk-card').trigger('keydown', { key: ' ' })
    expect(onClick).toHaveBeenCalledTimes(2)

    await wrapper.find('.vfk-card').trigger('keydown', { key: 'Tab' })
    expect(onClick).toHaveBeenCalledTimes(2)

    await wrapper.setProps({ disabled: true })
    await wrapper.find('.vfk-card').trigger('keydown', { key: 'Enter' })
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('点击根节点派发 click，禁用时阻止点击且不派发', async () => {
    const onClick = vi.fn()
    const wrapper = mount(VfkCard, {
      props: { interactive: true },
      attrs: { onClick },
    })

    await wrapper.find('.vfk-card').trigger('click')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onClick.mock.calls[0]?.[0]).toBeInstanceOf(MouseEvent)

    await wrapper.setProps({ disabled: true })
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    wrapper.find('.vfk-card').element.dispatchEvent(event)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(event.defaultPrevented).toBe(true)
  })

  it('长按 Enter / Space 不重复触发点击', async () => {
    const onClick = vi.fn()
    const wrapper = mount(VfkCard, {
      props: { interactive: true },
      attrs: { onClick },
    })

    await wrapper.find('.vfk-card').trigger('keydown', { key: 'Enter', repeat: true })
    await wrapper.find('.vfk-card').trigger('keydown', { key: ' ', repeat: true })
    expect(onClick).not.toHaveBeenCalled()

    await wrapper.find('.vfk-card').trigger('keydown', { key: 'Enter' })
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('只处理根节点自身的键盘事件，内部按钮的按键不会重复触发整卡点击', async () => {
    const onClick = vi.fn()
    const wrapper = mount(VfkCard, {
      props: { interactive: true },
      attrs: { onClick },
      slots: { default: () => h('button', { class: 'inner-action' }, '操作') },
    })

    await wrapper.find('.inner-action').trigger('keydown', { key: 'Enter' })
    expect(onClick).not.toHaveBeenCalled()
  })

  it('class 与 style 透传到根节点', () => {
    const wrapper = mount(VfkCard, {
      attrs: { class: 'custom-card', style: 'max-width: 320px' },
    })

    const root = wrapper.find('.vfk-card')
    expect(root.classes()).toContain('custom-card')
    expect(root.attributes('style')).toContain('max-width: 320px')
  })
})

describe('VfkCardHeader', () => {
  it('渲染标题、说明与图片、操作插槽', () => {
    const wrapper = mount(VfkCardHeader, {
      props: { header: '设计规范', description: '更新于 3 天前' },
      slots: {
        image: () => h('img', { src: 'cover.svg', alt: '' }),
        action: () => h('button', { class: 'header-action' }, '更多'),
      },
    })

    expect(wrapper.find('.vfk-card-header__image img').exists()).toBe(true)
    expect(wrapper.find('.vfk-card-header__header').text()).toBe('设计规范')
    expect(wrapper.find('.vfk-card-header__description').text()).toBe('更新于 3 天前')
    expect(wrapper.find('.vfk-card-header__action .header-action').exists()).toBe(true)
  })

  it('插槽内容优先于属性，未提供正文时不渲染正文容器', () => {
    const wrapper = mount(VfkCardHeader, {
      props: { header: '属性标题', description: '属性说明' },
      slots: {
        header: () => h('h3', '插槽标题'),
        description: () => '插槽说明',
      },
    })

    expect(wrapper.find('.vfk-card-header__header').text()).toBe('插槽标题')
    expect(wrapper.find('.vfk-card-header__description').text()).toBe('插槽说明')

    const empty = mount(VfkCardHeader)
    expect(empty.find('.vfk-card-header__body').exists()).toBe(false)
  })
})

describe('VfkCardPreview 与 VfkCardFooter', () => {
  it('渲染插槽内容并暴露根元素', () => {
    const preview = mount(VfkCardPreview, {
      slots: { default: () => h('img', { src: 'cover.svg', alt: '封面' }) },
    })
    expect(preview.find('.vfk-card-preview img').attributes('alt')).toBe('封面')
    expect((preview.vm.$.exposed as { el: { value: HTMLElement } }).el.value).toBe(
      preview.find('.vfk-card-preview').element,
    )

    const footer = mount(VfkCardFooter, {
      slots: { default: () => h('button', '查看详情') },
    })
    expect(footer.find('.vfk-card-footer button').text()).toBe('查看详情')
    expect((footer.vm.$.exposed as { el: { value: HTMLElement } }).el.value).toBe(
      footer.find('.vfk-card-footer').element,
    )
  })
})
