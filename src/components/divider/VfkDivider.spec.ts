import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkDivider } from './index'

describe('VfkDivider', () => {
  it('注册 fluent-divider 并使用官方默认写法', () => {
    expect(customElements.get('fluent-divider')).toBeDefined()

    const wrapper = mount(VfkDivider)
    const el = wrapper.find('fluent-divider')

    expect(el.exists()).toBe(true)
    expect(el.attributes('role')).toBe('separator')
    expect(el.attributes('orientation')).toBe('horizontal')
    expect(el.attributes('align-content')).toBe('center')
    expect(el.attributes('inset')).toBeUndefined()
    expect(el.attributes('appearance')).toBeUndefined()
    expect(el.element.children).toHaveLength(0)
    expect((wrapper.vm.$.exposed as { el: { value: HTMLElement } }).el.value).toBe(el.element)
  })

  it('映射垂直方向、文字位置、外观与 inset', () => {
    const wrapper = mount(VfkDivider, {
      props: { orientation: 'vertical', alignContent: 'start', appearance: 'brand', inset: true },
    })

    const el = wrapper.find('fluent-divider')
    expect(el.attributes('orientation')).toBe('vertical')
    expect(el.attributes('align-content')).toBe('start')
    expect(el.attributes('appearance')).toBe('brand')
    expect(el.attributes('inset')).toBe('')
  })

  it('带默认插槽时外包一层 span，并以 presentation 作为纯装饰', () => {
    const wrapper = mount(VfkDivider, {
      props: { role: 'presentation', alignContent: 'end' },
      slots: { default: '或' },
    })

    const el = wrapper.find('fluent-divider')
    expect(el.attributes('role')).toBe('presentation')
    const content = el.find('span')
    expect(content.exists()).toBe(true)
    expect(content.text()).toBe('或')
    expect(el.attributes('align-content')).toBe('end')
  })

  it('透传 aria-label 到宿主', () => {
    const wrapper = mount(VfkDivider, { attrs: { 'aria-label': '章节分隔' } })
    expect(wrapper.find('fluent-divider').attributes('aria-label')).toBe('章节分隔')
  })

  it('调用方用 v-if 关掉默认插槽时不渲染空的 span，切回后重新包裹', async () => {
    const wrapper = mount(
      defineComponent({
        components: { VfkDivider },
        setup: () => ({ withContent: ref(false) }),
        template: `
          <VfkDivider>
            <template v-if="withContent">或</template>
          </VfkDivider>
        `,
      }),
    )

    const divider = wrapper.findComponent(VfkDivider)
    expect(divider.find('fluent-divider > span').exists()).toBe(false)

    ;(wrapper.vm as unknown as { withContent: boolean }).withContent = true
    await nextTick()
    const content = divider.find('fluent-divider > span')
    expect(content.exists()).toBe(true)
    expect(content.text()).toBe('或')

    ;(wrapper.vm as unknown as { withContent: boolean }).withContent = false
    await nextTick()
    expect(divider.find('fluent-divider > span').exists()).toBe(false)
  })
})
