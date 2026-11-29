import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { VfkSlider } from './index'

interface SliderElement extends HTMLElement {
  value: string
  valueAsNumber: number
}

function sliderOf(wrapper: ReturnType<typeof mount>) {
  return wrapper.find('fluent-slider').element as SliderElement
}

/** 等待一帧，让官方元素完成连接后的初始化 */
function nextFrame() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
}

describe('VfkSlider', () => {
  it('注册 fluent-slider 并默认映射 medium、horizontal 与 0-100 区间', () => {
    expect(customElements.get('fluent-slider')).toBeDefined()

    const wrapper = mount(VfkSlider)
    const el = wrapper.find('fluent-slider')

    expect(el.exists()).toBe(true)
    expect(el.attributes('min')).toBe('0')
    expect(el.attributes('max')).toBe('100')
    expect(el.attributes('size')).toBe('medium')
    expect(el.attributes('orientation')).toBe('horizontal')
    expect(el.attributes('step')).toBeUndefined()
    expect(el.attributes('disabled')).toBeUndefined()
    expect(el.element.children).toHaveLength(0)
    expect((wrapper.vm.$.exposed as { el: { value: HTMLElement } }).el.value).toBe(el.element)
  })

  it('映射 modelValue、step、size、vertical 方向与禁用态', () => {
    const wrapper = mount(VfkSlider, {
      props: { modelValue: 6, min: 0, max: 10, step: 2, size: 'small', orientation: 'vertical', disabled: true },
    })
    const el = wrapper.find('fluent-slider')

    expect((el.element as SliderElement).value).toBe('6')
    expect(el.attributes('step')).toBe('2')
    expect(el.attributes('size')).toBe('small')
    expect(el.attributes('orientation')).toBe('vertical')
    expect(el.attributes('disabled')).toBe('')
  })

  it('超出区间的 modelValue 夹到边界后写入底层元素', async () => {
    const wrapper = mount(VfkSlider, { props: { modelValue: 150, max: 100 } })
    expect(sliderOf(wrapper).value).toBe('100')

    await wrapper.setProps({ modelValue: -20 })
    expect(sliderOf(wrapper).value).toBe('0')
  })

  it('连接后数值变化通过 v-model 回传，受控更新后不再重复派发', async () => {
    const wrapper = mount(VfkSlider, {
      attachTo: document.body,
      props: {
        modelValue: 30,
        'onUpdate:modelValue': (val: number) => wrapper.setProps({ modelValue: val }),
      },
    })
    const el = sliderOf(wrapper)
    await nextFrame()

    el.value = '60'
    await nextTick()
    await nextTick()

    expect(wrapper.emitted('update:modelValue')).toEqual([[60]])
    expect(wrapper.emitted('change')?.[0]?.[0]).toBe(60)
    expect(wrapper.props('modelValue')).toBe(60)
    expect(el.value).toBe('60')

    wrapper.unmount()
  })

  it('父级未更新 modelValue 时恢复底层数值且不重复派发', async () => {
    const wrapper = mount(VfkSlider, { attachTo: document.body, props: { modelValue: 30 } })
    const el = sliderOf(wrapper)
    await nextFrame()

    el.value = '60'
    await nextTick()
    await nextTick()

    expect(wrapper.emitted('update:modelValue')).toEqual([[60]])
    expect(wrapper.emitted('change')).toHaveLength(1)
    expect(el.value).toBe('30')

    wrapper.unmount()
  })

  it('透传 aria-label 并支持 thumb 插槽', () => {
    const wrapper = mount(VfkSlider, {
      attrs: { 'aria-label': '音量' },
      slots: { thumb: '<i class="custom-thumb"></i>' },
    })

    const el = wrapper.find('fluent-slider')
    expect(el.attributes('aria-label')).toBe('音量')
    expect(el.find('[slot="thumb"] .custom-thumb').exists()).toBe(true)
  })
})
