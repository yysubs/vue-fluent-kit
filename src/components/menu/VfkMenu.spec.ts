import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkButton } from '../button'
import { VfkMenu, VfkMenuButton, VfkMenuDivider, VfkMenuItem, VfkMenuList } from './index'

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

describe('VfkMenu / VfkMenuList / VfkMenuItem / VfkMenuButton', () => {
  it('直接为 trigger 与 primary-action 真实按钮附加 slot 属性，并映射菜单配置属性', () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkButton, VfkMenu, VfkMenuButton, VfkMenuDivider, VfkMenuItem, VfkMenuList },
        template: `
          <VfkMenu split persist-on-item-click max-height="240px">
            <template #primary-action>
              <VfkButton appearance="primary">保存</VfkButton>
            </template>
            <template #trigger>
              <VfkMenuButton appearance="primary" aria-label="更多保存选项" />
            </template>
            <VfkMenuList>
              <VfkMenuItem value="save" label="保存">
                <template #end>Ctrl+S</template>
              </VfkMenuItem>
              <VfkMenuDivider />
              <VfkMenuItem value="save-as" label="另存为" />
            </VfkMenuList>
          </VfkMenu>
        `,
      }),
    )

    const menu = wrapper.find('fluent-menu')
    expect(menu.exists()).toBe(true)
    expect(menu.attributes('split')).toBe('')
    expect(menu.attributes('persist-on-item-click')).toBe('')
    expect((menu.element as HTMLElement).style.getPropertyValue('--menu-max-height')).toBe('240px')

    const primaryBtn = wrapper.find('fluent-button')
    expect(primaryBtn.attributes('slot')).toBe('primary-action')

    const triggerBtn = wrapper.find('fluent-menu-button')
    expect(triggerBtn.attributes('slot')).toBe('trigger')
    expect(triggerBtn.attributes('icon-only')).toBe('')

    expect(wrapper.find('[role="separator"].vfk-menu-divider').exists()).toBe(true)
    expect(wrapper.find('[slot="end"]').text()).toBe('Ctrl+S')
  })

  it('普通菜单项触发 select 事件并冒泡到 VfkMenuList，禁用项不触发', async () => {
    const selected: Array<string | undefined> = []

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkMenuItem, VfkMenuList },
        setup() {
          return {
            onSelect: (value: string | undefined) => selected.push(value),
          }
        },
        template: `
          <VfkMenuList @select="onSelect">
            <VfkMenuItem value="copy" label="复制" />
            <VfkMenuItem value="delete" label="删除" disabled />
          </VfkMenuList>
        `,
      }),
    )

    await nextTick()
    const items = wrapper.findAll('fluent-menu-item')
    await items[0].trigger('click')
    await items[1].trigger('click')
    await nextTick()

    expect(selected).toEqual(['copy'])
  })

  it('支持 menuitemcheckbox 的 v-model:checked 与 menuitemradio 互斥切换', async () => {
    const showGrid = ref(false)
    const sortAsc = ref(true)
    const sortDesc = ref(false)

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkMenuDivider, VfkMenuItem, VfkMenuList },
        setup() {
          return { showGrid, sortAsc, sortDesc }
        },
        template: `
          <VfkMenuList>
            <VfkMenuItem v-model:checked="showGrid" role="menuitemcheckbox" value="grid" label="显示网格" />
            <VfkMenuDivider />
            <VfkMenuItem v-model:checked="sortAsc" role="menuitemradio" value="asc" label="升序" />
            <VfkMenuItem v-model:checked="sortDesc" role="menuitemradio" value="desc" label="降序" />
          </VfkMenuList>
        `,
      }),
    )

    await nextTick()
    const listEl = wrapper.find('fluent-menu-list').element as HTMLElement & {
      setItems: () => void
    }
    listEl.setItems()

    const items = wrapper.findAll('fluent-menu-item')
    await items[0].trigger('click')
    await nextTick()
    expect(showGrid.value).toBe(true)

    await items[2].trigger('click')
    await nextTick()
    expect(sortDesc.value).toBe(true)
    expect(sortAsc.value).toBe(false)
  })

  it('展开态按 Escape 阻止穿透外层弹窗，关闭态与 IME 组合态放行且返回 true', async () => {
    const outerSpy = vi.fn()
    document.addEventListener('keydown', outerSpy)

    try {
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkMenu, VfkMenuButton, VfkMenuItem, VfkMenuList },
          template: `
            <VfkMenu>
              <template #trigger>
                <VfkMenuButton class="menu-trigger">操作</VfkMenuButton>
              </template>
              <VfkMenuList>
                <VfkMenuItem value="a" label="选项 A" />
              </VfkMenuList>
            </VfkMenu>
          `,
        }),
      )
      await nextTick()

      const menuEl = wrapper.find('fluent-menu').element as HTMLElement & {
        menuKeydownHandler?: (event: KeyboardEvent) => boolean | void
      }
      const listEl = wrapper.find('fluent-menu-list').element
      const triggerEl = wrapper.find('.menu-trigger').element

      // 模拟菜单处于关闭态，按下 Escape 时不得调用 preventDefault 或 stopPropagation
      const closedEvent = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
      const closedResult = menuEl.menuKeydownHandler?.(closedEvent)
      expect(closedResult).toBe(true)
      expect(closedEvent.defaultPrevented).toBe(false)
      triggerEl.dispatchEvent(closedEvent)
      expect(outerSpy).toHaveBeenCalledTimes(1)

      // 模拟菜单展开态（触发 beforetoggle open）
      listEl.dispatchEvent(Object.assign(new Event('beforetoggle'), { newState: 'open' }))
      await nextTick()

      const openEvent = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
      triggerEl.dispatchEvent(openEvent)
      expect(openEvent.defaultPrevented).toBe(true)
      expect(outerSpy).toHaveBeenCalledTimes(1)

      // IME 组合态下即使展开也放行并返回 true
      listEl.dispatchEvent(Object.assign(new Event('beforetoggle'), { newState: 'open' }))
      await nextTick()
      const imeEvent = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
        isComposing: true,
      })
      expect(menuEl.menuKeydownHandler?.(imeEvent)).toBe(true)
      expect(imeEvent.defaultPrevented).toBe(false)
    } finally {
      document.removeEventListener('keydown', outerSpy)
    }
  })

  it('嵌套子菜单关闭不误触发外层 VfkMenu 的 open-change(false)，独立子菜单展开态隔离 Escape', async () => {
    const outerChanges: boolean[] = []
    const menuWrapper = mountAttached(
      defineComponent({
        components: { VfkMenu, VfkMenuButton, VfkMenuItem, VfkMenuList },
        setup: () => ({ onOpenChange: (open: boolean) => outerChanges.push(open) }),
        template: `
          <VfkMenu @open-change="onOpenChange">
            <template #trigger>
              <VfkMenuButton>更多</VfkMenuButton>
            </template>
            <VfkMenuList class="root-list">
              <VfkMenuItem value="parent" label="父项">
                <template #submenu>
                  <VfkMenuList class="sub-list">
                    <VfkMenuItem value="child" label="子项" />
                  </VfkMenuList>
                </template>
              </VfkMenuItem>
            </VfkMenuList>
          </VfkMenu>
        `,
      }),
    )
    await nextTick()

    // 兼容 jsdom 缺失 ToggleEvent 构造器
    const prevToggleEvent = (globalThis as { ToggleEvent?: unknown }).ToggleEvent
    if (typeof prevToggleEvent !== 'function') {
      ;(globalThis as { ToggleEvent?: unknown }).ToggleEvent = class FakeToggleEvent extends Event {
        newState: string
        constructor(type: string, init?: { newState?: string }) {
          super(type)
          this.newState = init?.newState ?? ''
        }
      }
    }
    const ToggleEventCtor = (globalThis as {
      ToggleEvent: new (type: string, init?: { newState?: string }) => Event
    }).ToggleEvent

    const outerSpy = vi.fn()
    document.addEventListener('keydown', outerSpy)
    try {
      menuWrapper
        .find('.root-list')
        .element.dispatchEvent(new ToggleEventCtor('toggle', { newState: 'open' }))
      menuWrapper
        .find('.sub-list')
        .element.dispatchEvent(new ToggleEventCtor('toggle', { newState: 'closed' }))
      await nextTick()
      expect(outerChanges).toEqual([true])

      // 独立 VfkMenuList 嵌套子菜单
      const standaloneWrapper = mountAttached(
        defineComponent({
          components: { VfkMenuItem, VfkMenuList },
          template: `
            <VfkMenuList class="standalone-root">
              <VfkMenuItem value="parent" label="父项">
                <template #submenu>
                  <VfkMenuList class="standalone-sub">
                    <VfkMenuItem value="child" label="子项" />
                  </VfkMenuList>
                </template>
              </VfkMenuItem>
            </VfkMenuList>
          `,
        }),
      )
      await nextTick()

      const subEl = standaloneWrapper.find('.standalone-sub').element as HTMLElement & {
        hidePopover?: () => void
      }
      const hidePopover = vi.fn()
      subEl.hidePopover = hidePopover
      subEl.dispatchEvent(new ToggleEventCtor('toggle', { newState: 'open' }))

      const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      document.body.dispatchEvent(esc)
      expect(hidePopover).toHaveBeenCalledTimes(1)
      expect(esc.defaultPrevented).toBe(true)
      expect(outerSpy).not.toHaveBeenCalled()
    } finally {
      document.removeEventListener('keydown', outerSpy)
      if (prevToggleEvent === undefined) {
        delete (globalThis as { ToggleEvent?: unknown }).ToggleEvent
      } else {
        ;(globalThis as { ToggleEvent?: unknown }).ToggleEvent = prevToggleEvent
      }
    }
  })
})
