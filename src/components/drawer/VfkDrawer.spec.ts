import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkPopover } from '../popover'
import { VfkDrawer, VfkDrawerBody } from './index'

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

function innerDialog(host: HTMLElement): HTMLDialogElement | null {
  return host.shadowRoot?.querySelector('dialog') ?? null
}

afterEach(() => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount()
  }
})

describe('VfkDrawer / VfkDrawerBody', () => {
  it('渲染 fluent-drawer / fluent-drawer-body 并映射类型、位置、尺寸与自定义宽度', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDrawer, VfkDrawerBody },
        template: `
          <VfkDrawer type="modal" position="end" size="large" width="420px" aria-describedby="drawer-desc">
            <VfkDrawerBody title="筛选条件" close-label="关闭抽屉">
              <p id="drawer-desc">按标签筛选</p>
              <template #footer>
                <span class="drawer-apply">应用</span>
              </template>
            </VfkDrawerBody>
          </VfkDrawer>
        `,
      }),
    )

    await flushUpdates()

    const host = wrapper.find('fluent-drawer')
    expect(host.exists()).toBe(true)
    expect(host.attributes('type')).toBe('modal')
    expect(host.attributes('position')).toBe('end')
    expect(host.attributes('size')).toBe('large')
    expect(host.attributes('aria-describedby')).toBe('drawer-desc')
    expect(host.attributes('style')).toContain('--drawer-width: 420px')

    const body = wrapper.find('fluent-drawer-body')
    expect(body.exists()).toBe(true)
    expect(body.find('.vfk-drawer-body__title').text()).toBe('筛选条件')
    expect(body.find('.vfk-drawer-body__footer .drawer-apply').text()).toBe('应用')

    const closeButton = body.find('.vfk-drawer-body__close fluent-button')
    expect(closeButton.exists()).toBe(true)
    expect(closeButton.attributes('aria-label')).toBe('关闭抽屉')
  })

  it('标题自动关联 aria-labelledby，外部 ariaLabelledby 优先', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDrawer, VfkDrawerBody },
        template: `
          <div>
            <VfkDrawer aria-labelledby="external-title">
              <VfkDrawerBody title="内部标题">内容</VfkDrawerBody>
            </VfkDrawer>
            <VfkDrawer>
              <VfkDrawerBody title="自动关联标题">内容</VfkDrawerBody>
            </VfkDrawer>
          </div>
        `,
      }),
    )

    await flushUpdates()
    const hosts = wrapper.findAll('fluent-drawer')
    expect(hosts[0].attributes('aria-labelledby')).toBe('external-title')

    const titleEl = wrapper.findAll('.vfk-drawer-body__title')[1]
    expect(titleEl.attributes('id')).toBeTruthy()
    expect(hosts[1].attributes('aria-labelledby')).toBe(titleEl.attributes('id'))
  })

  it('v-model 受控开关驱动底层 dialog 的 show / hide', async () => {
    const open = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDrawer, VfkDrawerBody },
        setup: () => ({ open }),
        template: `<VfkDrawer v-model="open"><VfkDrawerBody title="受控抽屉">内容</VfkDrawerBody></VfkDrawer>`,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-drawer').element as HTMLElement
    expect(innerDialog(host)?.open).toBe(false)

    open.value = true
    await flushUpdates()
    expect(innerDialog(host)?.open).toBe(true)

    open.value = false
    await flushUpdates()
    expect(innerDialog(host)?.open).toBe(false)
  })

  it('非模态抽屉打开时保持原焦点与滚动位置', async () => {
    const open = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDrawer },
        setup: () => ({ open }),
        template: `
          <button class="outside-trigger" type="button">触发</button>
          <VfkDrawer v-model="open" type="inline">
            <button class="inside-action" type="button">内部操作</button>
          </VfkDrawer>
        `,
      }),
    )

    await flushUpdates()
    const outside = wrapper.find('.outside-trigger').element as HTMLElement
    outside.focus()
    expect(document.activeElement).toBe(outside)

    const host = wrapper.find('fluent-drawer').element as HTMLElement & { show: () => void }
    host.show = () => {
      (wrapper.find('.inside-action').element as HTMLElement).focus()
    }
    open.value = true
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 30))

    expect(document.activeElement).toBe(outside)
  })

  it('非受控关闭（遮罩或 Escape）通过 toggle 事件回写 modelValue', async () => {
    const open = ref(true)
    const changes: boolean[] = []
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDrawer, VfkDrawerBody },
        setup: () => ({ open, onChange: (value: boolean) => changes.push(value) }),
        template: `
          <VfkDrawer v-model="open" @open-change="onChange">
            <VfkDrawerBody title="可关闭抽屉">内容</VfkDrawerBody>
          </VfkDrawer>
        `,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-drawer').element as HTMLElement
    expect(innerDialog(host)?.open).toBe(true)

    // 原生 cancel（Escape）会由官方元素调用 hide，再通过 toggle 事件回写受控值
    innerDialog(host)?.dispatchEvent(new Event('cancel'))
    await flushUpdates()

    expect(open.value).toBe(false)
    expect(changes).toEqual([false])
    expect(innerDialog(host)?.open).toBe(false)
  })

  it('忽略内部嵌套组件冒泡上来的 toggle 事件', async () => {
    const open = ref(true)
    const changes: boolean[] = []
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDrawer, VfkDrawerBody },
        setup: () => ({ open, onChange: (value: boolean) => changes.push(value) }),
        template: `
          <VfkDrawer v-model="open" @open-change="onChange">
            <VfkDrawerBody title="可关闭抽屉">
              <div id="nested-content">内容</div>
            </VfkDrawerBody>
          </VfkDrawer>
        `,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-drawer').element as HTMLElement
    const nested = wrapper.find('#nested-content').element as HTMLElement

    nested.dispatchEvent(
      new CustomEvent('toggle', { bubbles: true, detail: { newState: 'closed' } }),
    )
    await flushUpdates()

    expect(open.value).toBe(true)
    expect(changes).toEqual([])
    expect(innerDialog(host)?.open).toBe(true)
  })

  it('内置关闭按钮通过官方 close 插槽关闭抽屉', async () => {
    const open = ref(true)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDrawer, VfkDrawerBody },
        setup: () => ({ open }),
        template: `<VfkDrawer v-model="open"><VfkDrawerBody title="关闭测试">内容</VfkDrawerBody></VfkDrawer>`,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-drawer').element as HTMLElement
    expect(innerDialog(host)?.open).toBe(true)

    await wrapper.find('.vfk-drawer-body__close fluent-button').trigger('click')
    await flushUpdates()

    expect(innerDialog(host)?.open).toBe(false)
    expect(open.value).toBe(false)
  })

  it('恢复焦点前用户已聚焦外部元素时不抢占', async () => {
    const open = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDrawer },
        setup: () => ({ open }),
        template: `
          <button class="first-trigger" type="button">触发一</button>
          <button class="second-trigger" type="button">触发二</button>
          <VfkDrawer v-model="open" type="inline">
            <button class="inside-action" type="button">内部操作</button>
          </VfkDrawer>
        `,
      }),
    )

    await flushUpdates()
    const first = wrapper.find('.first-trigger').element as HTMLElement
    const second = wrapper.find('.second-trigger').element as HTMLElement
    first.focus()

    const host = wrapper.find('fluent-drawer').element as HTMLElement & { show: () => void }
    host.show = () => {
      (wrapper.find('.inside-action').element as HTMLElement).focus()
    }

    open.value = true
    await nextTick()
    second.focus()
    await new Promise((resolve) => setTimeout(resolve, 30))

    expect(document.activeElement).toBe(second)
  })

  it('命令式打开内嵌抽屉时保持原焦点', async () => {
    const open = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDrawer },
        setup: () => ({ open }),
        template: `
          <button class="outside-trigger" type="button">触发</button>
          <VfkDrawer v-model="open" type="inline">
            <button class="inside-action" type="button">内部操作</button>
          </VfkDrawer>
        `,
      }),
    )

    await flushUpdates()
    const outside = wrapper.find('.outside-trigger').element as HTMLElement
    outside.focus()
    const host = wrapper.find('fluent-drawer').element as HTMLElement & { show: () => void }
    host.show = () => {
      (wrapper.find('.inside-action').element as HTMLElement).focus()
    }

    const drawerInstance = wrapper.findComponent(VfkDrawer).vm as unknown as {
      show: () => void
    }
    drawerInstance.show()
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 30))

    expect(document.activeElement).toBe(outside)
  })

  it('暴露 show / hide 命令式方法，双向同步打开状态', async () => {
    const open = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDrawer, VfkDrawerBody },
        setup: () => ({ open }),
        template: `<VfkDrawer v-model="open"><VfkDrawerBody title="命令式">内容</VfkDrawerBody></VfkDrawer>`,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-drawer').element as HTMLElement
    const drawerInstance = wrapper.findComponent(VfkDrawer).vm as unknown as {
      show: () => void
      hide: () => void
    }

    drawerInstance.show()
    await flushUpdates()
    expect(innerDialog(host)?.open).toBe(true)
    expect(open.value).toBe(true)

    drawerInstance.hide()
    await flushUpdates()
    expect(innerDialog(host)?.open).toBe(false)
    expect(open.value).toBe(false)
  })

  it('modal 抽屉处于栈顶时按 Escape 阻止冒泡且不调用 preventDefault', async () => {
    const outerSpy = vi.fn()
    document.addEventListener('keydown', outerSpy)

    try {
      const open = ref(true)
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkDrawer, VfkDrawerBody },
          setup: () => ({ open }),
          template: `
            <VfkDrawer v-model="open" type="modal">
              <VfkDrawerBody title="模态抽屉">
                <button class="inside" type="button">内部</button>
              </VfkDrawerBody>
            </VfkDrawer>
          `,
        }),
      )
      await flushUpdates()

      const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      wrapper.find('.inside').element.dispatchEvent(esc)

      expect(esc.defaultPrevented).toBe(false)
      expect(outerSpy).not.toHaveBeenCalled()
    } finally {
      document.removeEventListener('keydown', outerSpy)
    }
  })

  it('inline 与 non-modal 抽屉不拦截 Escape 事件', async () => {
    const outerSpy = vi.fn()
    document.addEventListener('keydown', outerSpy)

    try {
      const open = ref(true)
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkDrawer },
          setup: () => ({ open }),
          template: `
            <VfkDrawer v-model="open" type="inline">
              <button class="inside" type="button">内部</button>
            </VfkDrawer>
          `,
        }),
      )
      await flushUpdates()

      const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      wrapper.find('.inside').element.dispatchEvent(esc)

      expect(esc.defaultPrevented).toBe(false)
      expect(outerSpy).toHaveBeenCalledTimes(1)
    } finally {
      document.removeEventListener('keydown', outerSpy)
    }
  })

  it('modal 抽屉内打开 VfkPopover 时，第 1 次 Escape 仅关浮层，第 2 次才轮到抽屉', async () => {
    const outerSpy = vi.fn()
    document.addEventListener('keydown', outerSpy)

    try {
      const drawerOpen = ref(true)
      const popoverOpen = ref(false)
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkDrawer, VfkDrawerBody, VfkPopover },
          setup: () => ({ drawerOpen, popoverOpen }),
          template: `
            <VfkDrawer v-model="drawerOpen" type="modal">
              <VfkDrawerBody title="抽屉">
                <VfkPopover v-model="popoverOpen" aria-label="内层浮层">
                  <button class="trigger" type="button">打开浮层</button>
                  <template #content><button class="pop-btn" type="button">浮层按钮</button></template>
                </VfkPopover>
              </VfkDrawerBody>
            </VfkDrawer>
          `,
        }),
      )
      await flushUpdates()
      popoverOpen.value = true
      await flushUpdates()

      const firstEsc = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
      wrapper.find('.pop-btn').element.dispatchEvent(firstEsc)
      await flushUpdates()

      expect(popoverOpen.value).toBe(false)
      expect(drawerOpen.value).toBe(true)
      expect(firstEsc.defaultPrevented).toBe(true)
      expect(outerSpy).not.toHaveBeenCalled()

      const secondEsc = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
      wrapper.find('.trigger').element.dispatchEvent(secondEsc)
      expect(secondEsc.defaultPrevented).toBe(false)
      expect(outerSpy).not.toHaveBeenCalled()
    } finally {
      document.removeEventListener('keydown', outerSpy)
    }
  })

  it('position="top" 映射 height / maxHeight / topOffset 并同步 data-vfk-open', async () => {
    const open = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDrawer, VfkDrawerBody },
        setup: () => ({ open }),
        template: `
          <VfkDrawer
            v-model="open"
            type="non-modal"
            position="top"
            height="280px"
            max-height="60vh"
            top-offset="56px"
          >
            <VfkDrawerBody title="顶部下拉">内容</VfkDrawerBody>
          </VfkDrawer>
        `,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-drawer')
    expect(host.attributes('position')).toBe('top')
    expect(host.attributes('style')).toContain('--vfk-drawer-height: 280px')
    expect(host.attributes('style')).toContain('--vfk-drawer-max-height: 60vh')
    expect(host.attributes('style')).toContain('--vfk-drawer-top-offset: 56px')
    expect(host.attributes('data-vfk-open')).toBeUndefined()

    open.value = true
    await flushUpdates()
    expect(host.attributes('data-vfk-open')).toBe('')
    expect(innerDialog(host.element as HTMLElement)?.open).toBe(true)

    open.value = false
    await flushUpdates()
    expect(host.attributes('data-vfk-open')).toBeUndefined()
    expect(innerDialog(host.element as HTMLElement)?.open).toBe(false)
  })

  it('展开状态下跨 modal 边界切换 type 时静默重开且同步 Escape 栈', async () => {
    const outerSpy = vi.fn()
    document.addEventListener('keydown', outerSpy)

    try {
      const open = ref(true)
      const type = ref<'inline' | 'modal'>('inline')
      const changes: boolean[] = []
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkDrawer, VfkDrawerBody },
          setup: () => ({
            open,
            type,
            onChange: (value: boolean) => changes.push(value),
          }),
          template: `
            <VfkDrawer v-model="open" :type="type" @open-change="onChange">
              <VfkDrawerBody title="动态抽屉">
                <button class="inside" type="button">内部</button>
              </VfkDrawerBody>
            </VfkDrawer>
          `,
        }),
      )

      await flushUpdates()
      const host = wrapper.find('fluent-drawer').element as HTMLElement
      expect(innerDialog(host)?.open).toBe(true)

      type.value = 'modal'
      await flushUpdates()

      expect(open.value).toBe(true)
      expect(changes).toEqual([])
      expect(innerDialog(host)?.open).toBe(true)

      const escModal = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      wrapper.find('.inside').element.dispatchEvent(escModal)
      expect(outerSpy).not.toHaveBeenCalled()

      type.value = 'inline'
      await flushUpdates()

      expect(open.value).toBe(true)
      expect(changes).toEqual([])
      expect(innerDialog(host)?.open).toBe(true)

      const escInline = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      wrapper.find('.inside').element.dispatchEvent(escInline)
      expect(outerSpy).toHaveBeenCalledTimes(1)
    } finally {
      document.removeEventListener('keydown', outerSpy)
    }
  })

  it('同一轮同时切换 type 并关闭抽屉时保持关闭态不误重开', async () => {
    const open = ref(true)
    const type = ref<'inline' | 'modal'>('inline')
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDrawer, VfkDrawerBody },
        setup: () => ({ open, type }),
        template: `
          <VfkDrawer v-model="open" :type="type">
            <VfkDrawerBody title="同时关闭">内容</VfkDrawerBody>
          </VfkDrawer>
        `,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-drawer').element as HTMLElement
    expect(innerDialog(host)?.open).toBe(true)

    type.value = 'modal'
    open.value = false
    await flushUpdates()

    expect(open.value).toBe(false)
    expect(innerDialog(host)?.open).toBe(false)
    expect(wrapper.find('fluent-drawer').attributes('data-vfk-open')).toBeUndefined()
  })

  it('同一轮从关闭态打开并切换为 modal 时仅调用一次 showModal', async () => {
    const open = ref(false)
    const type = ref<'inline' | 'modal'>('inline')
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDrawer, VfkDrawerBody },
        setup: () => ({ open, type }),
        template: `
          <VfkDrawer v-model="open" :type="type">
            <VfkDrawerBody title="同步切态打开">内容</VfkDrawerBody>
          </VfkDrawer>
        `,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-drawer').element as HTMLElement
    const dialog = innerDialog(host)
    expect(dialog).not.toBeNull()

    let showModalCount = 0
    const origShowModal = dialog!.showModal.bind(dialog)
    dialog!.showModal = () => {
      showModalCount += 1
      if (dialog!.open) {
        throw new DOMException(
          "Failed to execute 'showModal' on 'HTMLDialogElement': The element already has an 'open' attribute, and therefore cannot be opened modally.",
          'InvalidStateError',
        )
      }
      origShowModal()
    }

    type.value = 'modal'
    open.value = true
    await flushUpdates()

    expect(showModalCount).toBe(1)
    expect(open.value).toBe(true)
    expect(dialog!.open).toBe(true)
    expect(wrapper.find('fluent-drawer').attributes('data-vfk-open')).toBe('')
  })
})
