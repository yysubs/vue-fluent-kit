import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkRadio, VfkRadioGroup } from './index'

describe('VfkRadioGroup / VfkRadio', () => {
  it('注册 fluent-radio-group 与 fluent-radio 并同步方向与选中态', async () => {
    expect(customElements.get('fluent-radio-group')).toBeDefined()
    expect(customElements.get('fluent-radio')).toBeDefined()

    const Host = defineComponent({
      components: { VfkRadioGroup, VfkRadio },
      setup() {
        const plan = ref('pro')
        return { plan }
      },
      template: `
        <VfkRadioGroup v-model="plan" orientation="horizontal" name="plan" required>
          <VfkRadio value="free" label="免费版" />
          <VfkRadio value="pro" label="专业版" />
          <VfkRadio value="enterprise" label="企业版" disabled />
        </VfkRadioGroup>
      `,
    })

    const wrapper = mount(Host)
    await nextTick()

    const group = wrapper.find('fluent-radio-group')
    expect(group.attributes('orientation')).toBe('horizontal')
    expect(group.attributes('name')).toBe('plan')
    expect(group.attributes('required')).toBe('')

    const radios = wrapper.findAll('fluent-radio')
    expect(radios).toHaveLength(3)
    expect((radios[0].element as HTMLElement & { checked: boolean }).checked).toBe(false)
    expect((radios[1].element as HTMLElement & { checked: boolean }).checked).toBe(true)
    expect(radios[2].attributes('disabled')).toBe('')

    const labels = wrapper.findAll('label')
    expect(labels[0].attributes('for')).toBe(radios[0].attributes('id'))
    expect(labels[1].text()).toBe('专业版')

    wrapper.vm.plan = 'free'
    await nextTick()
    expect((radios[0].element as HTMLElement & { checked: boolean }).checked).toBe(true)
    expect((radios[1].element as HTMLElement & { checked: boolean }).checked).toBe(false)
  })

  it('派发 change 时更新 v-model，整组 disabled 时拦截变更', async () => {
    const Host = defineComponent({
      components: { VfkRadioGroup, VfkRadio },
      setup() {
        const value = ref('a')
        const disabled = ref(false)
        return { value, disabled }
      },
      template: `
        <VfkRadioGroup v-model="value" :disabled="disabled">
          <VfkRadio value="a" label="选项 A" />
          <VfkRadio value="b" label="选项 B" />
        </VfkRadioGroup>
      `,
    })

    const wrapper = mount(Host)
    await nextTick()

    const radios = wrapper.findAll('fluent-radio')
    const radioB = radios[1].element as HTMLElement & { checked: boolean }
    radioB.checked = true
    radioB.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(wrapper.vm.value).toBe('b')

    wrapper.vm.disabled = true
    await nextTick()
    expect(wrapper.find('fluent-radio-group').attributes('disabled')).toBe('')
    expect(radios[0].attributes('disabled')).toBe('')

    const radioA = radios[0].element as HTMLElement & { checked: boolean }
    radioA.checked = true
    radioA.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(wrapper.vm.value).toBe('b')
  })

  it('segmented 外观同步外观类、方向与选中类', async () => {
    const Host = defineComponent({
      components: { VfkRadioGroup, VfkRadio },
      setup() {
        const value = ref('b')
        return { value }
      },
      template: `
        <VfkRadioGroup v-model="value" appearance="segmented">
          <VfkRadio value="a" label="选项 A" />
          <VfkRadio value="b" label="选项 B" />
        </VfkRadioGroup>
      `,
    })

    const wrapper = mount(Host)
    await nextTick()

    const group = wrapper.find('fluent-radio-group')
    expect(group.classes()).toContain('vfk-radio-group--segmented')
    expect(group.attributes('orientation')).toBe('horizontal')

    const items = wrapper.findAll('.vfk-radio')
    expect(items[0].classes()).toContain('vfk-radio--segmented')
    expect(items[0].classes()).not.toContain('vfk-radio--checked')
    expect(items[1].classes()).toContain('vfk-radio--checked')

    wrapper.vm.value = 'a'
    await nextTick()
    expect(items[0].classes()).toContain('vfk-radio--checked')
    expect(items[1].classes()).not.toContain('vfk-radio--checked')
  })

  it('显式方向优先于外观默认值，默认外观不带分段类', async () => {
    const Host = defineComponent({
      components: { VfkRadioGroup, VfkRadio },
      template: `
        <div>
          <VfkRadioGroup appearance="segmented" orientation="vertical" model-value="a">
            <VfkRadio value="a" label="选项 A" />
          </VfkRadioGroup>
          <VfkRadioGroup model-value="a">
            <VfkRadio value="a" label="选项 A" />
          </VfkRadioGroup>
        </div>
      `,
    })

    const wrapper = mount(Host)
    await nextTick()

    const groups = wrapper.findAll('fluent-radio-group')
    expect(groups[0].attributes('orientation')).toBe('vertical')
    expect(groups[1].attributes('orientation')).toBe('vertical')
    expect(groups[1].classes()).not.toContain('vfk-radio-group--segmented')
    expect(wrapper.findAll('.vfk-radio')[1].classes()).not.toContain('vfk-radio--segmented')
  })

  it('非受控分段外观也能显示选中高亮', async () => {
    const Host = defineComponent({
      components: { VfkRadioGroup, VfkRadio },
      template: `
        <VfkRadioGroup appearance="segmented">
          <VfkRadio value="a" label="选项 A" />
          <VfkRadio value="b" label="选项 B" />
        </VfkRadioGroup>
      `,
    })

    const wrapper = mount(Host)
    await nextTick()
    expect(wrapper.findAll('.vfk-radio--checked')).toHaveLength(0)

    const radioB = wrapper.findAll('fluent-radio')[1].element as HTMLElement & { checked: boolean }
    radioB.checked = true
    radioB.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    await nextTick()

    const items = wrapper.findAll('.vfk-radio')
    expect(items[1].classes()).toContain('vfk-radio--checked')
    expect((wrapper.findAll('fluent-radio')[1].element as HTMLElement & { checked: boolean }).checked)
      .toBe(true)
  })

  it('未指定方向时切换外观会同步方向属性', async () => {
    const Host = defineComponent({
      components: { VfkRadioGroup, VfkRadio },
      setup() {
        const appearance = ref<'default' | 'segmented'>('default')
        return { appearance }
      },
      template: `
        <VfkRadioGroup :appearance="appearance" model-value="a">
          <VfkRadio value="a" label="选项 A" />
          <VfkRadio value="b" label="选项 B" />
        </VfkRadioGroup>
      `,
    })

    const wrapper = mount(Host)
    await nextTick()

    const group = wrapper.find('fluent-radio-group')
    expect(group.attributes('orientation')).toBe('vertical')

    wrapper.vm.appearance = 'segmented'
    await nextTick()
    expect(group.attributes('orientation')).toBe('horizontal')
    expect(wrapper.findAll('.vfk-radio')[0].classes()).toContain('vfk-radio--segmented')
  })
})
