import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { VfkEmptyState } from './index'

describe('VfkEmptyState', () => {
  it('默认应用 dashed 外观、medium 尺寸与 center 对齐，并按需省略空分区', () => {
    const wrapper = mount(VfkEmptyState)

    const root = wrapper.find('.vfk-empty-state')
    expect(root.exists()).toBe(true)
    expect(root.classes()).toEqual(
      expect.arrayContaining([
        'vfk-empty-state--dashed',
        'vfk-empty-state--medium',
        'vfk-empty-state--align-center',
      ]),
    )
    expect(root.find('.vfk-empty-state__icon').exists()).toBe(false)
    expect(root.find('.vfk-empty-state__title').exists()).toBe(false)
    expect(root.find('.vfk-empty-state__description').exists()).toBe(false)
    expect(root.find('.vfk-empty-state__actions').exists()).toBe(false)
    expect((wrapper.vm.$.exposed as { el: { value: HTMLElement } }).el.value).toBe(root.element)
  })

  it('按属性渲染外观、尺寸、对齐及标题和描述', () => {
    const wrapper = mount(VfkEmptyState, {
      props: {
        title: '暂无记录',
        description: '当前筛选条件下没有匹配数据。',
        appearance: 'plain',
        size: 'small',
        align: 'start',
      },
    })

    const root = wrapper.find('.vfk-empty-state')
    expect(root.classes()).toEqual(
      expect.arrayContaining([
        'vfk-empty-state--plain',
        'vfk-empty-state--small',
        'vfk-empty-state--align-start',
      ]),
    )
    expect(root.find('.vfk-empty-state__icon').exists()).toBe(false)
    expect(root.find('.vfk-empty-state__actions').exists()).toBe(false)
    expect(root.find('.vfk-empty-state__title').text()).toBe('暂无记录')
    expect(root.find('.vfk-empty-state__description').text()).toBe('当前筛选条件下没有匹配数据。')
  })

  it('插槽内容优先于 title / description 属性，并渲染 icon 与 actions 分区', () => {
    const wrapper = mount(VfkEmptyState, {
      props: {
        title: '属性标题',
        description: '属性描述',
        size: 'large',
      },
      slots: {
        icon: () => h('svg', { class: 'test-icon' }),
        title: () => h('h3', '插槽标题'),
        default: () => h('p', '插槽描述'),
        actions: () => h('button', { type: 'button' }, '重置筛选'),
      },
    })

    const root = wrapper.find('.vfk-empty-state')
    expect(root.classes()).toContain('vfk-empty-state--large')

    const icon = root.find('.vfk-empty-state__icon')
    expect(icon.exists()).toBe(true)
    expect(icon.attributes('aria-hidden')).toBe('true')
    expect(icon.find('svg.test-icon').exists()).toBe(true)

    expect(root.find('.vfk-empty-state__title').text()).toBe('插槽标题')
    expect(root.find('.vfk-empty-state__description').text()).toBe('插槽描述')
    expect(root.find('.vfk-empty-state__actions button').text()).toBe('重置筛选')
  })

  it('根节点自动转发 class、style 与 ARIA 属性', () => {
    const wrapper = mount(VfkEmptyState, {
      props: { title: '空状态' },
      attrs: {
        class: 'custom-empty',
        style: '--vfk-empty-state-bg: var(--colorNeutralBackground2)',
        role: 'status',
      },
    })

    const root = wrapper.find('.vfk-empty-state')
    expect(root.classes()).toContain('custom-empty')
    expect(root.attributes('style')).toContain('--vfk-empty-state-bg: var(--colorNeutralBackground2)')
    expect(root.attributes('role')).toBe('status')
  })
})
