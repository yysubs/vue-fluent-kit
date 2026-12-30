import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkButton } from '../button'
import { VfkNavDrawer, VfkNavItem } from './index'

const mountedWrappers: VueWrapper[] = []

function mountAttached(component: Parameters<typeof mount>[0]) {
  const wrapper = mount(component, { attachTo: document.body })
  mountedWrappers.push(wrapper)
  return wrapper
}

/** 等待 Vue 更新与底层 FAST 元素排队的渲染任务完成 */
async function flushUpdates() {
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve, 60))
  await nextTick()
}

afterEach(() => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount()
  }
})

describe('VfkNavDrawer', () => {
  it('渲染 inline 抽屉、默认宽度与导航语义，并暴露根元素', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer, VfkNavItem },
        template: `
          <VfkNavDrawer title="Fluent 示例">
            <VfkNavItem value="overview" label="概览" />
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()

    const host = wrapper.find('fluent-drawer')
    expect(host.exists()).toBe(true)
    expect(host.attributes('type')).toBe('inline')
    expect(host.attributes('role')).toBe('navigation')
    expect(host.attributes('aria-label')).toBe('主导航')
    expect(host.attributes('style')).toContain('--drawer-width: 260px')

    expect(wrapper.find('.vfk-nav-drawer__title').text()).toBe('Fluent 示例')
    expect(wrapper.find('fluent-tree').attributes('appearance')).toBe('transparent')
    expect(wrapper.find('fluent-tree-item').attributes('class')).toContain('vfk-nav-item')

    const expose = wrapper.findComponent(VfkNavDrawer).vm.$.exposed as {
      el: { value: HTMLElement | null }
    }
    expect(expose.el.value).toBe(host.element)
  })

  it('支持自定义宽度、头部插槽、右侧操作与底部插槽', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer, VfkNavItem },
        template: `
          <VfkNavDrawer width="320px" aria-label="站点导航">
            <template #header><span class="custom-brand">VFK</span></template>
            <template #header-actions><button type="button" class="header-action">设置</button></template>
            <VfkNavItem value="overview" label="概览" />
            <template #footer><span class="custom-footer">v0.6.0</span></template>
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()

    const host = wrapper.find('fluent-drawer')
    expect(host.attributes('aria-label')).toBe('站点导航')
    expect(host.attributes('style')).toContain('--drawer-width: 320px')
    expect(wrapper.find('.custom-brand').text()).toBe('VFK')
    expect(wrapper.find('.vfk-nav-drawer__header-actions .header-action').text()).toBe('设置')
    expect(wrapper.find('.vfk-nav-drawer__footer .custom-footer').text()).toBe('v0.6.0')
  })

  it('点击导航项同步 v-model 并派发 change', async () => {
    const selected = ref('overview')
    const changes: string[] = []

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer, VfkNavItem },
        setup() {
          return {
            selected,
            onChange: (value: string) => changes.push(value),
          }
        },
        template: `
          <VfkNavDrawer v-model="selected" @change="onChange">
            <VfkNavItem value="overview" label="概览" />
            <VfkNavItem value="components">
              <span class="components-label">组件</span>
            </VfkNavItem>
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()

    const items = wrapper.findAll('fluent-tree-item')
    expect((items[0].element as HTMLElement & { selected: boolean }).selected).toBe(true)

    await wrapper.find('.components-label').trigger('click')
    await nextTick()

    expect(selected.value).toBe('components')
    expect(changes).toEqual(['components'])
    expect((items[1].element as HTMLElement & { selected: boolean }).selected).toBe(true)
  })

  it('受控切换 modelValue 时同步导航项选中态', async () => {
    const selected = ref('overview')

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer, VfkNavItem },
        setup() {
          return { selected }
        },
        template: `
          <VfkNavDrawer v-model="selected">
            <VfkNavItem value="overview" label="概览" />
            <VfkNavItem value="components" label="组件" />
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()

    selected.value = 'components'
    await nextTick()

    const items = wrapper.findAll('fluent-tree-item')
    expect((items[0].element as HTMLElement & { selected: boolean }).selected).toBe(false)
    expect((items[1].element as HTMLElement & { selected: boolean }).selected).toBe(true)
  })

  it('不可选分组点击仅展开收起，不改变当前选中项', async () => {
    const selected = ref('overview')

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer, VfkNavItem },
        setup() {
          return { selected }
        },
        template: `
          <VfkNavDrawer v-model="selected">
            <VfkNavItem value="overview" label="概览" />
            <VfkNavItem value="group" label="资源" :selectable="false">
              <template #items>
                <VfkNavItem value="docs" label="文档" />
              </template>
            </VfkNavItem>
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()

    const group = wrapper.find('fluent-tree-item[data-vfk-value="group"]')
    const groupEl = group.element as HTMLElement & {
      expanded: boolean
      selected: boolean
      childTreeItems: HTMLElement[]
    }
    groupEl.childTreeItems = [wrapper.find('fluent-tree-item[data-vfk-value="docs"]').element as HTMLElement]

    await group.trigger('click')
    await nextTick()

    expect(groupEl.expanded).toBe(true)
    expect(groupEl.selected).toBe(false)
    expect(selected.value).toBe('overview')
  })

  it('modal / non-modal 未传 open 时默认关闭，支持 v-model:open、role 语义与 show / hide', async () => {
    const open = ref<boolean | undefined>(undefined)
    const type = ref<'modal' | 'non-modal'>('modal')
    const events: boolean[] = []

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer, VfkNavItem },
        setup: () => ({
          open,
          type,
          onOpenChange: (next: boolean) => events.push(next),
        }),
        template: `
          <VfkNavDrawer :type="type" :open="open" @update:open="open = $event" @open-change="onOpenChange">
            <VfkNavItem value="overview" label="概览" />
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-drawer')
    const inner = host.element.shadowRoot?.querySelector('dialog') ?? null
    expect(host.attributes('type')).toBe('modal')
    expect(host.attributes('role')).toBeUndefined()
    expect(inner?.open).toBe(false)

    const expose = wrapper.findComponent(VfkNavDrawer).vm.$.exposed as {
      show: () => void
      hide: () => void
    }
    expose.show()
    await flushUpdates()
    expect(inner?.open).toBe(true)
    expect(open.value).toBe(true)
    expect(events).toEqual([true])

    type.value = 'non-modal'
    await flushUpdates()
    expect(host.attributes('role')).toBe('navigation')
    expect(inner?.open).toBe(true)

    expose.hide()
    await flushUpdates()
    expect(inner?.open).toBe(false)
    expect(open.value).toBe(false)
    expect(events).toEqual([true, false])
  })

  it('position="top" 不强制 260px 宽度并映射 height / maxHeight / topOffset，显式 width 优先', async () => {
    const width = ref<string | undefined>(undefined)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer, VfkNavItem },
        setup: () => ({ width }),
        template: `
          <VfkNavDrawer
            type="non-modal"
            position="top"
            :open="true"
            :width="width"
            height="240px"
            max-height="60vh"
            top-offset="56px"
          >
            <VfkNavItem value="overview" label="概览" />
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-drawer')
    expect(host.attributes('position')).toBe('top')
    expect(host.attributes('style')).not.toContain('--drawer-width')
    expect(host.attributes('style')).toContain('--vfk-drawer-height: 240px')
    expect(host.attributes('style')).toContain('--vfk-drawer-max-height: 60vh')
    expect(host.attributes('style')).toContain('--vfk-drawer-top-offset: 56px')

    width.value = '640px'
    await nextTick()
    expect(host.attributes('style')).toContain('--drawer-width: 640px')
  })

  it('未传 open 时随 type 动态切换默认开合状态', async () => {
    const type = ref<'inline' | 'modal'>('inline')
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer, VfkNavItem },
        setup: () => ({ type }),
        template: `
          <VfkNavDrawer :type="type">
            <VfkNavItem value="overview" label="概览" />
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-drawer').element
    const inner = host.shadowRoot?.querySelector('dialog') ?? null
    expect(inner?.open).toBe(true)

    type.value = 'modal'
    await flushUpdates()
    expect(inner?.open).toBe(false)

    type.value = 'inline'
    await flushUpdates()
    expect(inner?.open).toBe(true)
  })

  it('传入 #content 插槽时跳过 VfkTree 并支持 focus() 聚焦首个可聚焦元素', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer },
        template: `
          <VfkNavDrawer title="账号列表">
            <template #content>
              <div class="account-cards">
                <button type="button" class="first-account">账号一</button>
                <button type="button" class="second-account">账号二</button>
              </div>
            </template>
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()
    expect(wrapper.find('fluent-tree').exists()).toBe(false)
    expect(wrapper.find('.vfk-nav-drawer__body .account-cards').exists()).toBe(true)

    const expose = wrapper.findComponent(VfkNavDrawer).vm.$.exposed as {
      focus: () => void
      blur: () => void
    }
    const first = wrapper.find('.first-account').element as HTMLElement
    expose.focus()
    expect(document.activeElement).toBe(first)

    expose.blur()
    expect(document.activeElement).not.toBe(first)
  })

  it('#content 含 VfkButton 时支持 focus() 聚焦，关闭态移除 data-vfk-open', async () => {
    const open = ref(true)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer, VfkButton },
        setup: () => ({ open }),
        template: `
          <VfkNavDrawer v-model:open="open" type="non-modal" position="top" title="账号操作">
            <template #content>
              <VfkButton class="content-action">切换账号</VfkButton>
            </template>
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-drawer')
    expect(host.attributes('data-vfk-open')).toBe('')

    const expose = wrapper.findComponent(VfkNavDrawer).vm.$.exposed as {
      focus: () => void
      blur: () => void
    }
    const actionBtn = wrapper.find('fluent-button.content-action').element as HTMLElement
    expose.focus()
    expect(document.activeElement).toBe(actionBtn)

    expose.blur()
    expect(document.activeElement).not.toBe(actionBtn)

    open.value = false
    await flushUpdates()
    expect(host.attributes('data-vfk-open')).toBeUndefined()
  })
})

describe('VfkNavItem', () => {
  it('渲染文案与前后置、行尾插槽，并暴露根元素', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer, VfkNavItem },
        template: `
          <VfkNavDrawer>
            <VfkNavItem value="overview" label="概览">
              <template #start><span class="item-icon">I</span></template>
              <template #end><span class="item-end">E</span></template>
              <template #aside><span class="item-count">3</span></template>
            </VfkNavItem>
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()

    const item = wrapper.find('fluent-tree-item')
    expect(item.attributes('class')).toContain('vfk-nav-item')
    expect(item.find('[slot="start"] .item-icon').text()).toBe('I')
    expect(item.find('[slot="end"] .item-end').text()).toBe('E')
    expect(item.find('[slot="aside"] .item-count').text()).toBe('3')

    const itemWrapper = wrapper.findComponent(VfkNavItem)
    const expose = itemWrapper.vm.$.exposed as { el: { value: HTMLElement | null } }
    expect(expose.el.value).toBe(item.element)
  })

  it('expanded 受控映射到宿主属性，便于 v-model:expanded 管理分组', async () => {
    const expanded = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer, VfkNavItem },
        setup() {
          return { expanded }
        },
        template: `
          <VfkNavDrawer>
            <VfkNavItem value="group" label="分组" :selectable="false" :expanded="expanded">
              <template #items>
                <VfkNavItem value="child" label="子项" />
              </template>
            </VfkNavItem>
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()
    const group = wrapper.find('fluent-tree-item[data-vfk-value="group"]')
    expect(group.attributes('expanded')).toBeUndefined()

    expanded.value = true
    await nextTick()
    expect(group.attributes('expanded')).toBe('')
  })

  it('selectable=false 映射到宿主属性，便于样式与读屏区分分组项', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer, VfkNavItem },
        template: `
          <VfkNavDrawer>
            <VfkNavItem value="group" label="分组" :selectable="false" />
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()

    expect(wrapper.find('fluent-tree-item').attributes('data-vfk-selectable')).toBe('false')
  })

  it('携带 vfk-selection-indicator 类并在选中时通过 selected 属性联动指示条', async () => {
    const selected = ref('overview')
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDrawer, VfkNavItem },
        setup: () => ({ selected }),
        template: `
          <VfkNavDrawer v-model="selected">
            <VfkNavItem value="overview" label="概览" />
            <VfkNavItem value="settings" label="设置" />
          </VfkNavDrawer>
        `,
      }),
    )

    await flushUpdates()
    const items = wrapper.findAll('fluent-tree-item')
    expect(items[0].classes()).toEqual(
      expect.arrayContaining(['vfk-nav-item', 'vfk-selection-indicator']),
    )
    expect(items[1].classes()).toEqual(
      expect.arrayContaining(['vfk-nav-item', 'vfk-selection-indicator']),
    )
    expect((items[0].element as HTMLElement & { selected: boolean }).selected).toBe(true)
    expect(items[0].attributes('selected')).toBeDefined()

    selected.value = 'settings'
    await flushUpdates()
    expect(items[0].attributes('selected')).toBeUndefined()
    expect(items[1].attributes('selected')).toBeDefined()
  })
})
