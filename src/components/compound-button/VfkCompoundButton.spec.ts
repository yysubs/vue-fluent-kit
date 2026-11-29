import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { VfkCompoundButton } from './index'

describe('VfkCompoundButton', () => {
  it('注册 fluent-compound-button 并正确映射默认属性与 description 插槽', () => {
    expect(customElements.get('fluent-compound-button')).toBeDefined()

    const wrapper = mount(VfkCompoundButton, {
      slots: { default: '新建任务', description: '创建一个待办事项' },
    })
    const el = wrapper.find('fluent-compound-button')

    expect(el.exists()).toBe(true)
    expect(el.attributes('appearance')).toBeUndefined()
    expect(el.attributes('shape')).toBe('rounded')
    expect(el.attributes('size')).toBe('medium')
    expect((el.element as HTMLElement & { type?: string }).type).toBe('button')
    expect(el.find('[slot="description"]').text()).toBe('创建一个待办事项')
    expect(el.text()).toContain('新建任务')
    expect((wrapper.vm.$.exposed as { el: { value: HTMLElement } }).el.value).toBe(el.element)
  })

  it('传递 appearance、shape、size、type 与 start / end 插槽', () => {
    const wrapper = mount(VfkCompoundButton, {
      props: { appearance: 'primary', shape: 'circular', size: 'large', type: 'submit' },
      slots: {
        start: '<i class="icon-start">+</i>',
        default: '新建',
        end: '<i class="icon-end">→</i>',
      },
    })

    const el = wrapper.find('fluent-compound-button')
    expect(el.attributes('appearance')).toBe('primary')
    expect(el.attributes('shape')).toBe('circular')
    expect(el.attributes('size')).toBe('large')
    expect((el.element as HTMLElement & { type?: string }).type).toBe('submit')
    expect(el.find('[slot="start"] .icon-start').exists()).toBe(true)
    expect(el.find('[slot="end"] .icon-end').exists()).toBe(true)
    expect(el.attributes('icon-only')).toBeUndefined()
  })

  it('仅有图标插槽时自动标记 icon-only，带 description 时不标记', () => {
    const iconOnly = mount(VfkCompoundButton, { slots: { start: '<svg />' } })
    expect(iconOnly.find('fluent-compound-button').attributes('icon-only')).toBe('')

    const withDescription = mount(VfkCompoundButton, {
      slots: { start: '<svg />', description: '说明' },
    })
    expect(withDescription.find('fluent-compound-button').attributes('icon-only')).toBeUndefined()
  })

  it('正常状态触发 click，disabled 或 disabledFocusable 时拦截 click', async () => {
    const enabled = mount(VfkCompoundButton, { slots: { default: '点我' } })
    await enabled.find('fluent-compound-button').trigger('click')
    expect(enabled.emitted('click')).toHaveLength(1)

    await enabled.setProps({ disabled: true })
    await enabled.find('fluent-compound-button').trigger('click')
    expect(enabled.emitted('click')).toHaveLength(1)

    await enabled.setProps({ disabled: false, disabledFocusable: true })
    await enabled.find('fluent-compound-button').trigger('click')
    expect(enabled.emitted('click')).toHaveLength(1)

    const disabled = mount(VfkCompoundButton, { props: { disabled: true }, slots: { default: '禁用' } })
    expect(disabled.find('fluent-compound-button').attributes('disabled')).toBe('')
    await disabled.find('fluent-compound-button').trigger('click')
    expect(disabled.emitted('click')).toBeUndefined()

    const focusableDisabled = mount(VfkCompoundButton, {
      props: { disabledFocusable: true },
      slots: { default: '可聚焦禁用' },
    })
    expect(focusableDisabled.find('fluent-compound-button').attributes('disabled-focusable')).toBe('')
    await focusableDisabled.find('fluent-compound-button').trigger('click')
    expect(focusableDisabled.emitted('click')).toBeUndefined()
  })

  it('暴露 focus 与 blur', () => {
    const wrapper = mount(VfkCompoundButton, { attachTo: document.body, slots: { default: '点我' } })
    const exposed = wrapper.vm.$.exposed as { focus: () => void; blur: () => void }

    expect(typeof exposed.focus).toBe('function')
    expect(typeof exposed.blur).toBe('function')

    wrapper.unmount()
  })
})
