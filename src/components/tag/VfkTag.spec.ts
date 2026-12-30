import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkInteractionTag, VfkTag, VfkTagGroup } from './index'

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

  it('支持 selectedStyle="tint-outline" 与 #aside 计数插槽', () => {
    const tagWrapper = mount(VfkTag, {
      props: { selected: true, selectedStyle: 'tint-outline' },
      slots: { default: () => 'Vue 3', aside: () => '12' },
    })
    expect(tagWrapper.find('.vfk-tag').classes()).toContain('vfk-tag--selected-tint-outline')
    expect(tagWrapper.find('.vfk-tag__aside').text()).toBe('12')

    const interactionWrapper = mount(VfkInteractionTag, {
      props: { selected: true, selectedStyle: 'tint-outline' },
      slots: { default: () => 'Fluent 2', aside: () => '8' },
    })
    expect(interactionWrapper.find('.vfk-tag').classes()).toContain(
      'vfk-tag--selected-tint-outline',
    )
    expect(
      interactionWrapper.find('.vfk-interaction-tag__button .vfk-tag__aside').text(),
    ).toBe('8')
  })
})

describe('VfkTagGroup', () => {
  it('单选模式使用 radiogroup / radio / aria-checked，支持 allowDeselect 与 change 事件', async () => {
    const changes: string[] = []
    const Host = defineComponent({
      components: { VfkTagGroup, VfkInteractionTag },
      setup() {
        const value = ref('7d')
        const allowDeselect = ref(false)
        return {
          value,
          allowDeselect,
          onChange: (next: string) => changes.push(next),
        }
      },
      template: `
        <VfkTagGroup
          v-model="value"
          :allow-deselect="allowDeselect"
          aria-label="时间范围"
          @change="onChange"
        >
          <VfkInteractionTag value="7d">近 7 天</VfkInteractionTag>
          <VfkInteractionTag value="30d">近 30 天</VfkInteractionTag>
        </VfkTagGroup>
      `,
    })

    const wrapper = mount(Host)
    const group = wrapper.find('.vfk-tag-group')
    expect(group.attributes('role')).toBe('radiogroup')
    expect(group.attributes('aria-label')).toBe('时间范围')

    const buttons = wrapper.findAll('.vfk-interaction-tag__button')
    expect(buttons[0].attributes('role')).toBe('radio')
    expect(buttons[0].attributes('aria-checked')).toBe('true')
    expect(buttons[0].attributes('aria-pressed')).toBeUndefined()
    expect(buttons[1].attributes('aria-checked')).toBe('false')

    await buttons[0].trigger('click')
    expect(wrapper.vm.value).toBe('7d')
    expect(changes).toEqual([])

    await buttons[1].trigger('click')
    expect(wrapper.vm.value).toBe('30d')
    expect(changes).toEqual(['30d'])
    expect(buttons[0].attributes('aria-checked')).toBe('false')
    expect(buttons[1].attributes('aria-checked')).toBe('true')

    wrapper.vm.allowDeselect = true
    await nextTick()
    await buttons[1].trigger('click')
    expect(wrapper.vm.value).toBe('')
    expect(changes).toEqual(['30d', ''])
  })

  it('单选模式维护 roving tabindex 并支持方向键与 Home / End 跳过禁用项', async () => {
    const Host = defineComponent({
      components: { VfkTagGroup, VfkInteractionTag },
      setup() {
        const value = ref('a')
        return { value }
      },
      template: `
        <VfkTagGroup v-model="value" aria-label="快捷切换">
          <VfkInteractionTag value="a">A</VfkInteractionTag>
          <VfkInteractionTag value="b" disabled>B</VfkInteractionTag>
          <VfkInteractionTag value="c">C</VfkInteractionTag>
        </VfkTagGroup>
      `,
    })

    const wrapper = mount(Host, { attachTo: document.body })
    await nextTick()
    const buttons = wrapper.findAll('.vfk-interaction-tag__button')
    expect(buttons[0].attributes('tabindex')).toBe('0')
    expect(buttons[1].attributes('tabindex')).toBeUndefined()
    expect(buttons[2].attributes('tabindex')).toBe('-1')

    const groupExposed = wrapper.findComponent(VfkTagGroup).vm as unknown as {
      focus: () => void
    }
    groupExposed.focus()
    expect(document.activeElement).toBe(buttons[0].element)

    await buttons[0].trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement).toBe(buttons[2].element)
    expect(buttons[2].attributes('tabindex')).toBe('0')
    expect(buttons[0].attributes('tabindex')).toBe('-1')

    await buttons[2].trigger('keydown', { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(buttons[0].element)

    await buttons[0].trigger('keydown', { key: 'End' })
    expect(document.activeElement).toBe(buttons[2].element)

    await buttons[2].trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(buttons[0].element)
    wrapper.unmount()
  })

  it('模板裸写 multiple 时正确识别多选模式并使用 group / aria-pressed', async () => {
    const Host = defineComponent({
      components: { VfkTagGroup, VfkInteractionTag },
      setup() {
        const selected = ref<string[]>(['vue'])
        return { selected }
      },
      template: `
        <VfkTagGroup multiple v-model="selected" aria-label="技术栈">
          <VfkInteractionTag value="vue">Vue 3</VfkInteractionTag>
          <VfkInteractionTag value="fluent">Fluent 2</VfkInteractionTag>
        </VfkTagGroup>
      `,
    })

    const wrapper = mount(Host)
    const group = wrapper.find('.vfk-tag-group')
    expect(group.attributes('role')).toBe('group')

    const buttons = wrapper.findAll('.vfk-interaction-tag__button')
    expect(buttons[0].attributes('role')).toBeUndefined()
    expect(buttons[0].attributes('aria-pressed')).toBe('true')
    expect(buttons[1].attributes('aria-pressed')).toBe('false')

    await buttons[1].trigger('click')
    expect(wrapper.vm.selected).toEqual(['vue', 'fluent'])
    expect(buttons[1].attributes('aria-pressed')).toBe('true')

    await buttons[0].trigger('click')
    expect(wrapper.vm.selected).toEqual(['fluent'])
    expect(buttons[0].attributes('aria-pressed')).toBe('false')
  })

  it('多选非受控模式内部维护数组并派发 update:modelValue 与 change', async () => {
    const wrapper = mount(
      defineComponent({
        components: { VfkTagGroup, VfkInteractionTag },
        template: `
          <VfkTagGroup multiple>
            <VfkInteractionTag value="x">X</VfkInteractionTag>
            <VfkInteractionTag value="y">Y</VfkInteractionTag>
          </VfkTagGroup>
        `,
      }),
    )

    const buttons = wrapper.findAll('.vfk-interaction-tag__button')
    await buttons[0].trigger('click')
    expect(buttons[0].attributes('aria-pressed')).toBe('true')
    await buttons[1].trigger('click')
    expect(buttons[1].attributes('aria-pressed')).toBe('true')
    await buttons[0].trigger('click')
    expect(buttons[0].attributes('aria-pressed')).toBe('false')

    const groupVm = wrapper.findComponent(VfkTagGroup)
    expect(groupVm.emitted('update:modelValue')).toEqual([[['x']], [['x', 'y']], [['y']]])
    expect(groupVm.emitted('change')).toHaveLength(3)
  })

  it('segmented 变体与属性继承生效，且子项显式属性优先', async () => {
    const Host = defineComponent({
      components: { VfkTagGroup, VfkInteractionTag },
      setup() {
        const value = ref('a')
        const disabled = ref(false)
        return { value, disabled }
      },
      template: `
        <VfkTagGroup
          v-model="value"
          variant="segmented"
          appearance="outline"
          selected-style="tint-outline"
          size="small"
          shape="circular"
          :disabled="disabled"
        >
          <VfkInteractionTag value="a">A</VfkInteractionTag>
          <VfkInteractionTag value="b" appearance="brand" size="medium" shape="rounded">B</VfkInteractionTag>
        </VfkTagGroup>
      `,
    })

    const wrapper = mount(Host)
    const group = wrapper.find('.vfk-tag-group')
    expect(group.classes()).toEqual(
      expect.arrayContaining(['vfk-tag-group--segmented', 'vfk-tag-group--circular']),
    )

    const tags = wrapper.findAll('.vfk-tag')
    expect(tags[0].classes()).toEqual(
      expect.arrayContaining([
        'vfk-tag--outline',
        'vfk-tag--small',
        'vfk-tag--circular',
        'vfk-tag--selected',
        'vfk-tag--selected-tint-outline',
      ]),
    )
    expect(tags[1].classes()).toEqual(
      expect.arrayContaining(['vfk-tag--brand', 'vfk-tag--medium', 'vfk-tag--rounded']),
    )

    wrapper.vm.disabled = true
    await nextTick()
    expect(group.attributes('aria-disabled')).toBe('true')
    expect(tags[0].classes()).toContain('vfk-tag--disabled')
    expect(tags[1].classes()).toContain('vfk-tag--disabled')
  })
})
