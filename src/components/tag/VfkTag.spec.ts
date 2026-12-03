import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkInteractionTag, VfkTag } from './index'

describe('VfkTag', () => {
  it('映射外观、尺寸、形状与选中态，并渲染关闭按钮', () => {
    const wrapper = mount(VfkTag, {
      props: {
        appearance: 'brand',
        size: 'small',
        shape: 'circular',
        selected: true,
        dismissible: true,
        dismissLabel: '移除标签',
      },
      slots: { default: () => 'Fluent 2' },
    })

    const root = wrapper.find('.vfk-tag')
    expect(root.classes()).toEqual(
      expect.arrayContaining([
        'vfk-tag--brand',
        'vfk-tag--small',
        'vfk-tag--circular',
        'vfk-tag--selected',
        'vfk-tag--dismissible',
      ]),
    )
    expect(root.text()).toContain('Fluent 2')

    const dismiss = wrapper.find('.vfk-tag__dismiss')
    expect(dismiss.attributes('type')).toBe('button')
    expect(dismiss.attributes('aria-label')).toBe('移除标签')
  })

  it('点击关闭按钮派发 dismiss，禁用时不派发', async () => {
    const wrapper = mount(VfkTag, {
      props: { dismissible: true },
      slots: { default: () => 'Vue 3' },
    })

    await wrapper.find('.vfk-tag__dismiss').trigger('click')
    expect(wrapper.emitted('dismiss')).toHaveLength(1)

    await wrapper.setProps({ disabled: true })
    expect(wrapper.find('.vfk-tag__dismiss').attributes('disabled')).toBeDefined()
    await wrapper.find('.vfk-tag__dismiss').trigger('click')
    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })
})

describe('VfkInteractionTag', () => {
  it('主按钮带 aria-pressed，点击切换并同步 v-model:selected', async () => {
    const Host = defineComponent({
      components: { VfkInteractionTag },
      setup() {
        const selected = ref(false)
        return { selected }
      },
      template: `
        <VfkInteractionTag v-model:selected="selected" dismissible>
          Accessibility
        </VfkInteractionTag>
      `,
    })

    const wrapper = mount(Host)
    const button = wrapper.find('.vfk-interaction-tag__button')
    expect(button.element.tagName).toBe('BUTTON')
    expect(button.attributes('aria-pressed')).toBe('false')

    await button.trigger('click')
    expect(wrapper.vm.selected).toBe(true)
    expect(button.attributes('aria-pressed')).toBe('true')
    expect(wrapper.find('.vfk-tag').classes()).toContain('vfk-tag--selected')
  })

  it('未传 selected 时由内部记录切换结果', async () => {
    const wrapper = mount(VfkInteractionTag, {
      props: { appearance: 'outline' },
      slots: { default: () => 'Filter' },
    })

    const button = wrapper.find('.vfk-interaction-tag__button')
    expect(button.attributes('aria-pressed')).toBe('false')

    await button.trigger('click')
    expect(button.attributes('aria-pressed')).toBe('true')
    expect(wrapper.emitted('update:selected')).toEqual([[true]])
    expect(wrapper.emitted('select')?.[0]?.[0]).toBe(true)
  })

  it('受控 selected 以父级值为准', async () => {
    const wrapper = mount(VfkInteractionTag, {
      props: { selected: false },
      slots: { default: () => 'Filter' },
    })

    await wrapper.find('.vfk-interaction-tag__button').trigger('click')
    expect(wrapper.emitted('update:selected')).toEqual([[true]])
    expect(wrapper.find('.vfk-interaction-tag__button').attributes('aria-pressed')).toBe('false')
  })

  it('关闭按钮不触发选中切换，禁用时主按钮与关闭按钮均不可用', async () => {
    const wrapper = mount(VfkInteractionTag, {
      props: { dismissible: true, dismissLabel: '移除筛选' },
      slots: { default: () => 'Filter' },
    })

    await wrapper.find('.vfk-tag__dismiss').trigger('click')
    expect(wrapper.emitted('dismiss')).toHaveLength(1)
    expect(wrapper.emitted('update:selected')).toBeUndefined()

    await wrapper.setProps({ disabled: true })
    expect(wrapper.find('.vfk-interaction-tag__button').attributes('disabled')).toBeDefined()
    expect(wrapper.find('.vfk-tag__dismiss').attributes('disabled')).toBeDefined()
    await wrapper.find('.vfk-interaction-tag__button').trigger('click')
    await wrapper.find('.vfk-tag__dismiss').trigger('click')
    expect(wrapper.emitted('update:selected')).toBeUndefined()
    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })

  it('expose focus 聚焦主按钮', async () => {
    const wrapper = mount(VfkInteractionTag, {
      attachTo: document.body,
      slots: { default: () => 'Focusable' },
    })
    await nextTick()

    const exposed = wrapper.vm as unknown as { focus: () => void }
    exposed.focus()
    expect(document.activeElement).toBe(wrapper.find('.vfk-interaction-tag__button').element)
    wrapper.unmount()
  })
})
