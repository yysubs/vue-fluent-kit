import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkAccordion, VfkAccordionItem } from './index'

const mountedWrappers: VueWrapper[] = []

function mountAttached(component: Parameters<typeof mount>[0]) {
  const wrapper = mount(component, { attachTo: document.body })
  mountedWrappers.push(wrapper)
  return wrapper
}

afterEach(() => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount()
  }
})

interface ItemElement extends HTMLElement {
  expanded: boolean
}

interface AccordionElement extends HTMLElement {
  setItems: () => void
}

function getAccordion(wrapper: VueWrapper) {
  return wrapper.find('fluent-accordion')
}

function getItems(wrapper: VueWrapper) {
  return wrapper.findAll('fluent-accordion-item').map((item) => item.element as ItemElement)
}

/** jsdom 不会自动跑 slotchange 相关流程，显式同步一次官方的子项列表与事件监听 */
async function ready(wrapper: VueWrapper) {
  await nextTick()
  ;(getAccordion(wrapper).element as AccordionElement).setItems()
  await nextTick()
}

describe('VfkAccordion / VfkAccordionItem', () => {
  it('注册官方元素并映射展开模式、标题层级、字号、箭头位置与插槽', async () => {
    expect(customElements.get('fluent-accordion')).toBeDefined()
    expect(customElements.get('fluent-accordion-item')).toBeDefined()

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkAccordion, VfkAccordionItem },
        template: `
          <VfkAccordion expand-mode="single">
            <VfkAccordionItem value="a" heading="标题 A" :heading-level="3" size="large" marker-position="end" block>
              <template #start><span class="icon-start">I</span></template>
              <span class="item-content">内容 A</span>
            </VfkAccordionItem>
            <VfkAccordionItem value="b" disabled expanded>
              <template #heading><em class="custom-heading">H</em></template>
              <template #marker-expanded><i class="marker-expanded">E</i></template>
              <template #marker-collapsed><i class="marker-collapsed">C</i></template>
            </VfkAccordionItem>
          </VfkAccordion>
        `,
      }),
    )

    const accordion = getAccordion(wrapper)
    expect(accordion.exists()).toBe(true)
    expect(accordion.attributes('expand-mode')).toBe('single')

    const items = getItems(wrapper)
    expect(items).toHaveLength(2)
    expect(items[0].dataset.vfkValue).toBe('a')
    expect(items[0].getAttribute('heading-level')).toBe('3')
    expect(items[0].getAttribute('size')).toBe('large')
    expect(items[0].getAttribute('marker-position')).toBe('end')
    expect(items[0].getAttribute('block')).toBe('')
    expect(items[0].hasAttribute('expanded')).toBe(false)
    expect(items[0].querySelector('[slot="heading"]')?.textContent).toBe('标题 A')
    expect(items[0].querySelector('[slot="start"] .icon-start')?.textContent).toBe('I')
    expect(items[0].querySelector('.item-content')?.textContent).toBe('内容 A')

    expect(items[1].getAttribute('disabled')).toBe('')
    expect(items[1].getAttribute('expanded')).toBe('')
    expect(items[1].getAttribute('heading-level')).toBe('2')
    expect(items[1].hasAttribute('size')).toBe(false)
    expect(items[1].hasAttribute('block')).toBe(false)
    expect(items[1].querySelector('[slot="heading"] .custom-heading')?.textContent).toBe('H')
    expect(items[1].querySelector('[slot="marker-expanded"] .marker-expanded')?.textContent).toBe('E')
    expect(items[1].querySelector('[slot="marker-collapsed"] .marker-collapsed')?.textContent).toBe('C')
    expect(items[0].querySelector('[slot="marker-expanded"]')).toBeNull()
  })

  it('single 模式下 v-model 为字符串，点击切换展开项且已展开项不收起', async () => {
    const active = ref<string>('a')
    const changed: string[] = []

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkAccordion, VfkAccordionItem },
        setup() {
          return { active, onChange: (value: string | string[]) => changed.push(String(value)) }
        },
        template: `
          <VfkAccordion v-model="active" expand-mode="single" @change="onChange">
            <VfkAccordionItem value="a" heading="A" />
            <VfkAccordionItem value="b" heading="B" />
            <VfkAccordionItem value="c" heading="C" disabled />
          </VfkAccordion>
        `,
      }),
    )
    await ready(wrapper)

    let items = getItems(wrapper)
    expect(items.map((item) => item.expanded)).toEqual([true, false, false])

    await wrapper.findAll('fluent-accordion-item')[1].trigger('click')
    await nextTick()

    expect(active.value).toBe('b')
    expect(changed).toEqual(['b'])
    items = getItems(wrapper)
    expect(items.map((item) => item.expanded)).toEqual([false, true, false])

    // 再次点击已展开项：官方保持展开，值不变，不重复触发
    await wrapper.findAll('fluent-accordion-item')[1].trigger('click')
    await nextTick()
    expect(changed).toEqual(['b'])

    // 禁用项点击不触发变更
    await wrapper.findAll('fluent-accordion-item')[2].trigger('click')
    await nextTick()
    expect(active.value).toBe('b')
    expect(changed).toEqual(['b'])
  })

  it('multi 模式下 v-model 为数组，可同时展开多项并保持 DOM 顺序', async () => {
    const expanded = ref<string[]>([])
    const changed: string[][] = []

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkAccordion, VfkAccordionItem },
        setup() {
          return {
            expanded,
            onChange: (value: string | string[]) => changed.push([...(value as string[])]),
          }
        },
        template: `
          <VfkAccordion v-model="expanded" @change="onChange">
            <VfkAccordionItem value="a" heading="A" />
            <VfkAccordionItem value="b" heading="B" />
            <VfkAccordionItem value="c" heading="C" />
          </VfkAccordion>
        `,
      }),
    )
    await ready(wrapper)
    expect(getAccordion(wrapper).attributes('expand-mode')).toBe('multi')

    const items = wrapper.findAll('fluent-accordion-item')
    await items[2].trigger('click')
    await nextTick()
    await items[0].trigger('click')
    await nextTick()

    expect(expanded.value).toEqual(['a', 'c'])
    expect(changed).toEqual([['c'], ['a', 'c']])
    expect(getItems(wrapper).map((item) => item.expanded)).toEqual([true, false, true])

    // 再点 a 收起
    await items[0].trigger('click')
    await nextTick()
    expect(expanded.value).toEqual(['c'])
  })

  it('受控值变化时同步子项展开状态，动态新增的子项也按受控值展开', async () => {
    const active = ref<string>('a')
    const list = ref(['a', 'b'])

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkAccordion, VfkAccordionItem },
        setup() {
          return { active, list }
        },
        template: `
          <VfkAccordion v-model="active" expand-mode="single">
            <VfkAccordionItem v-for="item in list" :key="item" :value="item" :heading="item" />
          </VfkAccordion>
        `,
      }),
    )
    await ready(wrapper)

    active.value = 'b'
    await nextTick()
    expect(getItems(wrapper).map((item) => item.expanded)).toEqual([false, true])

    // 受控值先指向尚未渲染的 c，再把 c 加进来，新子项应按受控值自动展开
    active.value = 'c'
    await nextTick()
    expect(getItems(wrapper).map((item) => item.expanded)).toEqual([false, false])

    list.value = ['a', 'b', 'c']
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 0))

    const items = getItems(wrapper)
    expect(items).toHaveLength(3)
    expect(items.map((item) => item.expanded)).toEqual([false, false, true])

    active.value = ''
    await nextTick()
    expect(getItems(wrapper).every((item) => !item.expanded)).toBe(true)
  })

  it('multi 模式下直接 push / splice 修改 v-model 数组也会同步子项', async () => {
    const expanded = ref<string[]>(['a'])

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkAccordion, VfkAccordionItem },
        setup() {
          return { expanded }
        },
        template: `
          <VfkAccordion v-model="expanded">
            <VfkAccordionItem value="a" heading="A" />
            <VfkAccordionItem value="b" heading="B" />
            <VfkAccordionItem value="c" heading="C" />
          </VfkAccordion>
        `,
      }),
    )
    await ready(wrapper)
    expect(getItems(wrapper).map((item) => item.expanded)).toEqual([true, false, false])

    expanded.value.push('c')
    await nextTick()
    expect(getItems(wrapper).map((item) => item.expanded)).toEqual([true, false, true])

    expanded.value.splice(0, 1)
    await nextTick()
    expect(getItems(wrapper).map((item) => item.expanded)).toEqual([false, false, true])
  })

  it('不传 modelValue 时按子项自身 expanded 渲染，点击仍触发 change', async () => {
    const changed: string[][] = []

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkAccordion, VfkAccordionItem },
        setup() {
          return { onChange: (value: string | string[]) => changed.push([...(value as string[])]) }
        },
        template: `
          <VfkAccordion @change="onChange">
            <VfkAccordionItem value="a" heading="A" expanded />
            <VfkAccordionItem value="b" heading="B" />
          </VfkAccordion>
        `,
      }),
    )
    await ready(wrapper)

    expect(getItems(wrapper).map((item) => item.expanded)).toEqual([true, false])

    await wrapper.findAll('fluent-accordion-item')[1].trigger('click')
    await nextTick()
    expect(changed).toEqual([['a', 'b']])
    expect(getItems(wrapper).map((item) => item.expanded)).toEqual([true, true])
  })

  it('折叠内容里冒泡上来的 change 事件不会被当成手风琴自己的变更', async () => {
    const active = ref<string>('a')
    const changed: string[] = []

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkAccordion, VfkAccordionItem },
        setup() {
          return { active, onChange: (value: string | string[]) => changed.push(String(value)) }
        },
        template: `
          <VfkAccordion v-model="active" expand-mode="single" @change="onChange">
            <VfkAccordionItem value="a" heading="A">
              <button class="inner-trigger" type="button">inner</button>
            </VfkAccordionItem>
            <VfkAccordionItem value="b" heading="B" />
          </VfkAccordion>
        `,
      }),
    )
    await ready(wrapper)

    wrapper.find('.inner-trigger').element.dispatchEvent(new CustomEvent('change', { bubbles: true }))
    await nextTick()

    expect(active.value).toBe('a')
    expect(changed).toEqual([])
    expect(getItems(wrapper).map((item) => item.expanded)).toEqual([true, false])
  })
})
