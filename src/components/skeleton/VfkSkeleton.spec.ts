import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { VfkSkeleton, VfkSkeletonItem } from './index'

describe('VfkSkeleton', () => {
  it('容器声明 aria-busy，读屏文案单独使用 status 角色', () => {
    const wrapper = mount(VfkSkeleton)

    const root = wrapper.find('.vfk-skeleton')
    expect(root.exists()).toBe(true)
    expect(root.attributes('role')).toBeUndefined()
    expect(root.attributes('aria-busy')).toBe('true')

    const label = root.find('.vfk-skeleton__label')
    expect(label.attributes('role')).toBe('status')
    expect(label.text()).toBe('正在加载')
    expect((wrapper.vm.$.exposed as { el: { value: HTMLElement } }).el.value).toBe(root.element)
  })

  it('支持自定义读屏文案，传空字符串时不渲染隐藏文案', () => {
    const custom = mount(VfkSkeleton, { props: { label: 'Loading content' } })
    expect(custom.find('.vfk-skeleton__label').text()).toBe('Loading content')

    const silent = mount(VfkSkeleton, { props: { label: '' } })
    expect(silent.find('.vfk-skeleton__label').exists()).toBe(false)
  })
})

describe('VfkSkeletonItem', () => {
  it('rectangle 默认占满一行并设置高度，占位块对读屏隐藏', () => {
    const wrapper = mount(VfkSkeletonItem)

    const el = wrapper.find('.vfk-skeleton-item')
    expect(el.classes()).toEqual(
      expect.arrayContaining([
        'vfk-skeleton-item--rectangle',
        'vfk-skeleton-item--wave',
        'vfk-skeleton-item--opaque',
      ]),
    )
    expect(el.attributes('style')).toContain('height: 16px')
    expect(el.attributes('style')).not.toContain('width')
    expect(el.attributes('aria-hidden')).toBe('true')
  })

  it('circle 与 square 宽高相等，形状与尺寸按属性映射', () => {
    const circle = mount(VfkSkeletonItem, { props: { shape: 'circle', size: 40 } })
    expect(circle.find('.vfk-skeleton-item').classes()).toContain('vfk-skeleton-item--circle')
    expect(circle.find('.vfk-skeleton-item').attributes('style')).toContain('width: 40px')
    expect(circle.find('.vfk-skeleton-item').attributes('style')).toContain('height: 40px')

    const square = mount(VfkSkeletonItem, { props: { shape: 'square', size: 128 } })
    const squareEl = square.find('.vfk-skeleton-item')
    expect(squareEl.classes()).toContain('vfk-skeleton-item--square')
    expect(squareEl.attributes('style')).toContain('width: 128px')
    expect(squareEl.attributes('style')).toContain('height: 128px')
  })
})

describe('VfkSkeleton 组合', () => {
  it('子项继承父级动画与外观，也可以单独覆盖', () => {
    const wrapper = mount({
      render() {
        return h(VfkSkeleton, { animation: 'pulse', appearance: 'translucent' }, () => [
          h(VfkSkeletonItem, { size: 24 }),
          h(VfkSkeletonItem, { size: 20, animation: 'wave', appearance: 'opaque' }),
        ])
      },
    })

    const items = wrapper.findAll('.vfk-skeleton-item')
    expect(items).toHaveLength(2)
    expect(items[0].classes()).toEqual(
      expect.arrayContaining(['vfk-skeleton-item--pulse', 'vfk-skeleton-item--translucent']),
    )
    expect(items[1].classes()).toEqual(
      expect.arrayContaining(['vfk-skeleton-item--wave', 'vfk-skeleton-item--opaque']),
    )
  })

  it('父级动画与外观变更后子项同步更新', async () => {
    const animation = ref<'wave' | 'pulse'>('wave')
    const appearance = ref<'opaque' | 'translucent'>('opaque')
    const wrapper = mount({
      render() {
        return h(
          VfkSkeleton,
          { animation: animation.value, appearance: appearance.value },
          () => h(VfkSkeletonItem),
        )
      },
    })

    const item = wrapper.find('.vfk-skeleton-item')
    expect(item.classes()).toEqual(
      expect.arrayContaining(['vfk-skeleton-item--wave', 'vfk-skeleton-item--opaque']),
    )

    animation.value = 'pulse'
    appearance.value = 'translucent'
    await nextTick()

    expect(wrapper.find('.vfk-skeleton-item').classes()).toEqual(
      expect.arrayContaining(['vfk-skeleton-item--pulse', 'vfk-skeleton-item--translucent']),
    )
  })

  it('容器 class 与 style 透传，独立使用的占位块保持默认外观', () => {
    const wrapper = mount(VfkSkeleton, {
      attrs: { class: 'custom-skeleton', style: 'max-width: 320px' },
      slots: { default: () => h(VfkSkeletonItem) },
    })

    expect(wrapper.find('.vfk-skeleton').classes()).toContain('custom-skeleton')
    expect(wrapper.find('.vfk-skeleton').attributes('style')).toContain('max-width: 320px')
    expect(wrapper.find('.vfk-skeleton-item').classes()).toContain('vfk-skeleton-item--wave')
  })
})
