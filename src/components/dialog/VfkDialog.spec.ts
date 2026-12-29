import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkPopover } from '../popover'
import { VfkDialog, VfkDialogBody } from './index'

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

describe('VfkDialog / VfkDialogBody', () => {
  it('渲染 fluent-dialog / fluent-dialog-body 并映射类型、无障碍属性与面板宽度', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialog, VfkDialogBody },
        template: `
          <VfkDialog
            type="alert"
            aria-describedby="dlg-desc"
            max-width="720px"
          >
            <VfkDialogBody title="删除确认" close-label="关闭对话框">
              <p id="dlg-desc">删除后不可恢复</p>
            </VfkDialogBody>
          </VfkDialog>
        `,
      }),
    )

    await flushUpdates()

    const host = wrapper.find('fluent-dialog')
    expect(host.exists()).toBe(true)
    expect(host.attributes('type')).toBe('alert')
    expect(host.attributes('aria-describedby')).toBe('dlg-desc')
    expect(host.attributes('style')).toContain('--vfk-dialog-max-width: 720px')

    const body = wrapper.find('fluent-dialog-body')
    expect(body.exists()).toBe(true)
    expect(body.find('.vfk-dialog-body__title').text()).toBe('删除确认')

    const closeButton = body.find('.vfk-dialog-body__close fluent-button')
    expect(closeButton.exists()).toBe(true)
    expect(closeButton.attributes('aria-label')).toBe('关闭对话框')
    expect(closeButton.attributes('icon-only')).toBe('')
  })

  it('v-model 受控开关驱动底层 dialog 的 show / hide', async () => {
    const open = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialog, VfkDialogBody },
        setup: () => ({ open }),
        template: `<VfkDialog v-model="open"><VfkDialogBody title="受控对话框">内容</VfkDialogBody></VfkDialog>`,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-dialog').element as HTMLElement
    expect(innerDialog(host)?.open).toBe(false)

    open.value = true
    await flushUpdates()
    expect(innerDialog(host)?.open).toBe(true)

    open.value = false
    await flushUpdates()
    expect(innerDialog(host)?.open).toBe(false)
  })

  it('标题自动关联 aria-labelledby，外部 ariaLabel 优先', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialog, VfkDialogBody },
        template: `
          <div>
            <VfkDialog aria-label="外部名称">
              <VfkDialogBody title="内部标题">内容</VfkDialogBody>
            </VfkDialog>
            <VfkDialog>
              <VfkDialogBody title="自动关联标题">内容</VfkDialogBody>
            </VfkDialog>
          </div>
        `,
      }),
    )

    await flushUpdates()
    const hosts = wrapper.findAll('fluent-dialog')
    expect(hosts[0].attributes('aria-label')).toBe('外部名称')
    expect(hosts[0].attributes('aria-labelledby')).toBeUndefined()

    const titleEl = wrapper.findAll('.vfk-dialog-body__title')[1]
    expect(titleEl.attributes('id')).toBeTruthy()
    expect(titleEl.attributes('slot')).toBe('title')
    expect(hosts[1].attributes('aria-labelledby')).toBe(titleEl.attributes('id'))
  })

  it('非受控关闭（遮罩或 Escape）通过 toggle 事件回写 modelValue', async () => {
    const open = ref(true)
    const changes: boolean[] = []
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialog, VfkDialogBody },
        setup: () => ({ open, onChange: (value: boolean) => changes.push(value) }),
        template: `
          <VfkDialog v-model="open" @open-change="onChange">
            <VfkDialogBody title="可关闭对话框">内容</VfkDialogBody>
          </VfkDialog>
        `,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-dialog').element as HTMLElement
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
        components: { VfkDialog, VfkDialogBody },
        setup: () => ({ open, onChange: (value: boolean) => changes.push(value) }),
        template: `
          <VfkDialog v-model="open" @open-change="onChange">
            <VfkDialogBody title="可关闭对话框">
              <div id="nested-content">内容</div>
            </VfkDialogBody>
          </VfkDialog>
        `,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-dialog').element as HTMLElement
    const nested = wrapper.find('#nested-content').element as HTMLElement

    nested.dispatchEvent(
      new CustomEvent('toggle', { bubbles: true, detail: { newState: 'closed' } }),
    )
    await flushUpdates()

    expect(open.value).toBe(true)
    expect(changes).toEqual([])
    expect(innerDialog(host)?.open).toBe(true)
  })

  it('内置关闭按钮通过官方 close 插槽关闭对话框', async () => {
    const open = ref(true)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialog, VfkDialogBody },
        setup: () => ({ open }),
        template: `<VfkDialog v-model="open"><VfkDialogBody title="关闭测试">内容</VfkDialogBody></VfkDialog>`,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-dialog').element as HTMLElement
    expect(innerDialog(host)?.open).toBe(true)

    await wrapper.find('.vfk-dialog-body__close fluent-button').trigger('click')
    await flushUpdates()

    expect(innerDialog(host)?.open).toBe(false)
    expect(open.value).toBe(false)
  })

  it('暴露 show / hide 命令式方法，双向同步打开状态', async () => {
    const open = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialog, VfkDialogBody },
        setup: () => ({ open }),
        template: `<VfkDialog v-model="open"><VfkDialogBody title="命令式">内容</VfkDialogBody></VfkDialog>`,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-dialog').element as HTMLElement
    const dialogInstance = wrapper.findComponent(VfkDialog).vm as unknown as {
      show: () => void
      hide: () => void
    }

    dialogInstance.show()
    await flushUpdates()
    expect(innerDialog(host)?.open).toBe(true)
    expect(open.value).toBe(true)

    dialogInstance.hide()
    await flushUpdates()
    expect(innerDialog(host)?.open).toBe(false)
    expect(open.value).toBe(false)
  })

  it('modal 叠加于自定义弹窗之上时按 Escape 阻止冒泡且不调用 preventDefault', async () => {
    const outerSpy = vi.fn()
    document.addEventListener('keydown', outerSpy)

    try {
      const open = ref(true)
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkDialog, VfkDialogBody },
          setup: () => ({ open }),
          template: `
            <VfkDialog v-model="open" type="modal">
              <VfkDialogBody title="模态">
                <button class="inside" type="button">内部</button>
              </VfkDialogBody>
            </VfkDialog>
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

  it('alert 类型按 Escape 同时调用 preventDefault 与 stopPropagation，不关闭也不穿透', async () => {
    const outerSpy = vi.fn()
    document.addEventListener('keydown', outerSpy)

    try {
      const open = ref(true)
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkDialog, VfkDialogBody },
          setup: () => ({ open }),
          template: `
            <VfkDialog v-model="open" type="alert">
              <VfkDialogBody title="警告">
                <button class="inside" type="button">确认</button>
              </VfkDialogBody>
            </VfkDialog>
          `,
        }),
      )
      await flushUpdates()

      const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      wrapper.find('.inside').element.dispatchEvent(esc)
      await flushUpdates()

      expect(esc.defaultPrevented).toBe(true)
      expect(outerSpy).not.toHaveBeenCalled()
      expect(open.value).toBe(true)
      expect(innerDialog(wrapper.find('fluent-dialog').element as HTMLElement)?.open).toBe(true)
    } finally {
      document.removeEventListener('keydown', outerSpy)
    }
  })

  it('内部打开 VfkPopover 时，第 1 次 Escape 仅关浮层，第 2 次才轮到 VfkDialog', async () => {
    const outerSpy = vi.fn()
    document.addEventListener('keydown', outerSpy)

    try {
      const dialogOpen = ref(true)
      const popoverOpen = ref(false)
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkDialog, VfkDialogBody, VfkPopover },
          setup: () => ({ dialogOpen, popoverOpen }),
          template: `
            <VfkDialog v-model="dialogOpen" type="modal">
              <VfkDialogBody title="外层对话框">
                <VfkPopover v-model="popoverOpen" aria-label="内层浮层">
                  <button class="trigger" type="button">打开浮层</button>
                  <template #content><button class="pop-btn" type="button">浮层按钮</button></template>
                </VfkPopover>
              </VfkDialogBody>
            </VfkDialog>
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
      expect(dialogOpen.value).toBe(true)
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

  it('tone="danger" 时设置 data-vfk-tone 属性，默认中性态不设置', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialog, VfkDialogBody },
        template: `
          <div>
            <VfkDialog>
              <VfkDialogBody title="中性">内容</VfkDialogBody>
            </VfkDialog>
            <VfkDialog tone="danger" type="alert">
              <VfkDialogBody title="危险">不可逆操作</VfkDialogBody>
            </VfkDialog>
          </div>
        `,
      }),
    )

    await flushUpdates()
    const hosts = wrapper.findAll('fluent-dialog')
    expect(hosts[0].attributes('data-vfk-tone')).toBeUndefined()
    expect(hosts[1].attributes('data-vfk-tone')).toBe('danger')
  })

  it('modal 禁用 closeOnBackdrop 后拦截遮罩点击，但不影响关闭按钮与正文点击', async () => {
    const open = ref(true)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialog, VfkDialogBody },
        setup: () => ({ open }),
        template: `
          <VfkDialog v-model="open" type="modal" :close-on-backdrop="false">
            <VfkDialogBody title="禁用遮罩关闭">
              <button class="body-btn" type="button">正文按钮</button>
            </VfkDialogBody>
          </VfkDialog>
        `,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-dialog').element as HTMLElement
    const dialog = innerDialog(host)
    expect(dialog?.open).toBe(true)

    dialog?.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }))
    await flushUpdates()
    expect(open.value).toBe(true)
    expect(dialog?.open).toBe(true)

    await wrapper.find('.body-btn').trigger('click')
    await flushUpdates()
    expect(open.value).toBe(true)

    await wrapper.find('.vfk-dialog-body__close fluent-button').trigger('click')
    await flushUpdates()
    expect(open.value).toBe(false)
    expect(dialog?.open).toBe(false)
  })

  it('alert 开启 closeOnBackdrop 后保留 alertdialog 语义并允许点击遮罩关闭，点击正文不关闭', async () => {
    const open = ref(true)
    const changes: boolean[] = []
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialog, VfkDialogBody },
        setup: () => ({ open, onChange: (value: boolean) => changes.push(value) }),
        template: `
          <VfkDialog v-model="open" type="alert" :close-on-backdrop="true" @open-change="onChange">
            <VfkDialogBody title="可点遮罩关闭的警报">
              <button class="body-btn" type="button">正文按钮</button>
            </VfkDialogBody>
          </VfkDialog>
        `,
      }),
    )

    await flushUpdates()
    const host = wrapper.find('fluent-dialog').element as HTMLElement
    const dialog = innerDialog(host)
    expect(dialog?.getAttribute('role')).toBe('alertdialog')
    expect(dialog?.open).toBe(true)

    await wrapper.find('.body-btn').trigger('click')
    await flushUpdates()
    expect(open.value).toBe(true)

    dialog?.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }))
    await flushUpdates()
    expect(open.value).toBe(false)
    expect(changes).toEqual([false])
    expect(dialog?.open).toBe(false)
  })

  it('modal 默认允许 Escape 关闭，设为 closeOnEscape=false 后阻止关闭与穿透', async () => {
    const outerSpy = vi.fn()
    document.addEventListener('keydown', outerSpy)

    try {
      const open = ref(true)
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkDialog, VfkDialogBody },
          setup: () => ({ open }),
          template: `
            <VfkDialog v-model="open" type="modal" :close-on-escape="false">
              <VfkDialogBody title="禁用 Escape">
                <button class="inside" type="button">内部</button>
              </VfkDialogBody>
            </VfkDialog>
          `,
        }),
      )
      await flushUpdates()

      const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      wrapper.find('.inside').element.dispatchEvent(esc)
      await flushUpdates()

      expect(esc.defaultPrevented).toBe(true)
      expect(outerSpy).not.toHaveBeenCalled()
      expect(open.value).toBe(true)
    } finally {
      document.removeEventListener('keydown', outerSpy)
    }
  })

  it('alert 与 non-modal 开启 closeOnEscape 后按 Escape 可关闭并阻止穿透', async () => {
    const outerSpy = vi.fn()
    document.addEventListener('keydown', outerSpy)

    try {
      const alertOpen = ref(true)
      const alertWrapper = mountAttached(
        defineComponent({
          components: { VfkDialog, VfkDialogBody },
          setup: () => ({ alertOpen }),
          template: `
            <VfkDialog v-model="alertOpen" type="alert" :close-on-escape="true">
              <VfkDialogBody title="允许 Escape">
                <button class="inside" type="button">内部</button>
              </VfkDialogBody>
            </VfkDialog>
          `,
        }),
      )
      await flushUpdates()

      const esc1 = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      alertWrapper.find('.inside').element.dispatchEvent(esc1)
      await flushUpdates()

      expect(esc1.defaultPrevented).toBe(true)
      expect(outerSpy).not.toHaveBeenCalled()
      expect(alertOpen.value).toBe(false)

      const nonModalOpen = ref(true)
      const nonModalWrapper = mountAttached(
        defineComponent({
          components: { VfkDialog, VfkDialogBody },
          setup: () => ({ nonModalOpen }),
          template: `
            <VfkDialog v-model="nonModalOpen" type="non-modal" :close-on-escape="true">
              <VfkDialogBody title="非模态允许 Escape">
                <button class="inside" type="button">内部</button>
              </VfkDialogBody>
            </VfkDialog>
          `,
        }),
      )
      await flushUpdates()

      const esc2 = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      nonModalWrapper.find('.inside').element.dispatchEvent(esc2)
      await flushUpdates()

      expect(esc2.defaultPrevented).toBe(true)
      expect(outerSpy).not.toHaveBeenCalled()
      expect(nonModalOpen.value).toBe(false)
    } finally {
      document.removeEventListener('keydown', outerSpy)
    }
  })

  it('focusKey 在打开态变化时重聚焦 [autofocus] 或回退首个可聚焦元素，关闭态不抢焦点', async () => {
    const open = ref(true)
    const focusKey = ref('step-1')
    const hasAuto = ref(true)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialog, VfkDialogBody },
        setup: () => ({ open, focusKey, hasAuto }),
        template: `
          <div>
            <button id="outside-btn" type="button">外部按钮</button>
            <VfkDialog v-model="open" :focus-key="focusKey">
              <VfkDialogBody title="重聚焦测试" :closable="false">
                <button id="first-btn" type="button">第一个按钮</button>
                <button v-if="hasAuto" id="auto-btn" type="button" autofocus>自动聚焦按钮</button>
              </VfkDialogBody>
            </VfkDialog>
          </div>
        `,
      }),
    )

    await flushUpdates()
    const outsideBtn = wrapper.find('#outside-btn').element as HTMLButtonElement
    outsideBtn.focus()
    expect(document.activeElement).toBe(outsideBtn)

    focusKey.value = 'step-2'
    await flushUpdates()
    expect(document.activeElement).toBe(wrapper.find('#auto-btn').element)

    hasAuto.value = false
    focusKey.value = 'step-3'
    await flushUpdates()
    expect(document.activeElement).toBe(wrapper.find('#first-btn').element)

    open.value = false
    await flushUpdates()
    outsideBtn.focus()
    focusKey.value = 'step-4'
    await flushUpdates()
    expect(document.activeElement).toBe(outsideBtn)
  })
})
