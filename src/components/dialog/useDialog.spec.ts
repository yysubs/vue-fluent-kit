import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, nextTick } from 'vue'
import { createDialogController, useDialog, VfkDialogHost, type DialogController } from './index'

const mountedWrappers: VueWrapper[] = []

function mountAttached(component: Parameters<typeof mount>[0]) {
  const wrapper = mount(component, { attachTo: document.body })
  mountedWrappers.push(wrapper)
  return wrapper
}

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

describe('VfkDialogHost / useDialog', () => {
  it('通过 provide/inject 获取控制器并支持 alert / confirm / danger / focusCancel', async () => {
    let dialog!: DialogController
    const Child = defineComponent({
      setup() {
        dialog = useDialog()
        return {}
      },
      template: `<div class="child">child</div>`,
    })

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialogHost, Child },
        template: `<VfkDialogHost><Child /></VfkDialogHost>`,
      }),
    )

    await flushUpdates()
    expect(dialog.count.value).toBe(0)

    const alertPromise = dialog.alert({ title: '提示', message: '操作已完成' })
    await flushUpdates()
    const host = wrapper.find('fluent-dialog').element as HTMLElement
    expect(innerDialog(host)?.open).toBe(true)
    expect(wrapper.find('.vfk-dialog-body__title').text()).toBe('提示')
    expect(wrapper.find('.vfk-dialog-host__message').text()).toBe('操作已完成')

    await wrapper.find('.vfk-dialog-body__actions fluent-button').trigger('click')
    await alertPromise
    await flushUpdates()
    expect(innerDialog(host)?.open).toBe(false)

    const confirmPromise = dialog.confirm({
      title: '删除确认',
      message: '删除后无法恢复',
      tone: 'danger',
      confirmText: '确认删除',
      cancelText: '再想想',
      focusCancel: true,
    })
    await flushUpdates()
    expect(host.getAttribute('data-vfk-tone')).toBe('danger')
    const buttons = wrapper.findAll('.vfk-dialog-body__actions fluent-button')
    expect(buttons).toHaveLength(2)
    expect(buttons[0].text()).toBe('再想想')
    expect(buttons[0].attributes('autofocus')).toBeDefined()
    expect(buttons[1].text()).toBe('确认删除')
    expect(buttons[1].classes()).toContain('vfk-dialog-action--danger')

    await buttons[1].trigger('click')
    expect(await confirmPromise).toBe(true)
  })

  it('支持外部 controller 绑定与 open 自定义操作及 dismissValue', async () => {
    const controller = createDialogController()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialogHost },
        setup: () => ({ controller }),
        template: `<VfkDialogHost :controller="controller" />`,
      }),
    )

    await flushUpdates()
    const resultPromise = controller.open<'save' | 'discard' | 'cancel'>({
      title: '保存更改',
      message: '当前内容尚未保存',
      dismissValue: 'cancel',
      actions: [
        { value: 'discard', label: '丢弃', appearance: 'subtle', danger: true },
        { value: 'save', label: '保存', appearance: 'primary', autofocus: true },
      ],
    })
    await flushUpdates()

    const actionButtons = wrapper.findAll('.vfk-dialog-body__actions fluent-button')
    expect(actionButtons).toHaveLength(2)
    expect(actionButtons[0].classes()).toContain('vfk-dialog-action--danger')
    expect(actionButtons[1].attributes('autofocus')).toBeDefined()

    await actionButtons[0].trigger('click')
    expect(await resultPromise).toBe('discard')

    const dismissPromise = controller.open<'save' | 'cancel'>({
      title: '再次确认',
      message: '测试取消返回值',
      dismissValue: 'cancel',
      actions: [{ value: 'save', label: '保存', appearance: 'primary' }],
    })
    await flushUpdates()

    await wrapper.find('.vfk-dialog-body__close fluent-button').trigger('click')
    expect(await dismissPromise).toBe('cancel')
  })

  it('支持 FIFO 队列连续推进、关闭队首自动重开下一项、按 id 关闭与 clear 清空', async () => {
    const controller = createDialogController()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialogHost },
        setup: () => ({ controller }),
        template: `<VfkDialogHost :controller="controller" />`,
      }),
    )

    await flushUpdates()
    const p1 = controller.confirm({ id: 'd1', title: '第 1 项', message: 'A' })
    const p2 = controller.confirm({ id: 'd2', title: '第 2 项', message: 'B' })
    const p3 = controller.confirm({ id: 'd3', title: '第 3 项', message: 'C' })
    await flushUpdates()

    expect(controller.count.value).toBe(3)
    expect(wrapper.find('.vfk-dialog-body__title').text()).toBe('第 1 项')

    // 点击确认推进至第 2 项，对话框保持打开
    const confirmBtn1 = wrapper.findAll('.vfk-dialog-body__actions fluent-button')[1]
    await confirmBtn1.trigger('click')
    await flushUpdates()
    expect(await p1).toBe(true)
    expect(controller.current.value?.id).toBe('d2')
    expect(wrapper.find('.vfk-dialog-body__title').text()).toBe('第 2 项')
    expect(innerDialog(wrapper.find('fluent-dialog').element as HTMLElement)?.open).toBe(true)
    expect(document.activeElement).toBe(
      wrapper.findAll('.vfk-dialog-body__actions fluent-button')[1].element,
    )

    // 通过关闭按钮取消队首后自动重开第 3 项
    await wrapper.find('.vfk-dialog-body__close fluent-button').trigger('click')
    await flushUpdates()
    expect(await p2).toBe(false)
    expect(controller.current.value?.id).toBe('d3')
    expect(wrapper.find('.vfk-dialog-body__title').text()).toBe('第 3 项')
    expect(innerDialog(wrapper.find('fluent-dialog').element as HTMLElement)?.open).toBe(true)

    // 按 id 关闭并验证 clear 清空
    const p4 = controller.confirm({ id: 'd4', title: '第 4 项', message: 'D' })
    controller.close('d4')
    expect(await p4).toBe(false)
    expect(controller.count.value).toBe(1)

    controller.clear()
    await flushUpdates()
    expect(await p3).toBe(false)
    expect(controller.count.value).toBe(0)
    expect(innerDialog(wrapper.find('fluent-dialog').element as HTMLElement)?.open).toBe(false)
  })

  it('跨 non-modal 与 modal 边界切换时正常重开下一项', async () => {
    const controller = createDialogController()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialogHost },
        setup: () => ({ controller }),
        template: `<VfkDialogHost :controller="controller" />`,
      }),
    )

    const p1 = controller.open({
      title: '非模态',
      type: 'non-modal',
      actions: [{ value: 'next', label: '下一步', appearance: 'primary' }],
    })
    const p2 = controller.confirm({
      title: '模态警报',
      type: 'alert',
    })
    await flushUpdates()

    const host = wrapper.find('fluent-dialog').element as HTMLElement
    expect(host.getAttribute('type')).toBe('non-modal')
    expect(innerDialog(host)?.open).toBe(true)

    await wrapper.find('.vfk-dialog-body__actions fluent-button').trigger('click')
    await flushUpdates()
    expect(await p1).toBe('next')
    expect(host.getAttribute('type')).toBe('alert')
    expect(innerDialog(host)?.open).toBe(true)

    await wrapper.findAll('.vfk-dialog-body__actions fluent-button')[0].trigger('click')
    expect(await p2).toBe(false)
  })

  it('宿主卸载时自动清空内部控制器并结束待处理 Promise', async () => {
    let dialog!: DialogController
    const Child = defineComponent({
      setup() {
        dialog = useDialog()
        return {}
      },
      template: `<div />`,
    })
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialogHost, Child },
        template: `<VfkDialogHost><Child /></VfkDialogHost>`,
      }),
    )

    const pending = dialog.confirm('卸载测试')
    await flushUpdates()
    expect(dialog.count.value).toBe(1)

    wrapper.unmount()
    expect(await pending).toBe(false)
    expect(dialog.count.value).toBe(0)
  })

  it('无 actions 的 open 弹窗点击默认确认按钮时返回 dismissValue 并保持打开推进下一项', async () => {
    const controller = createDialogController()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDialogHost },
        setup: () => ({ controller }),
        template: `<VfkDialogHost :controller="controller" />`,
      }),
    )

    const p1 = controller.open<'dismissed'>({
      id: 'open-1',
      title: '默认按钮项',
      message: '无自定义操作按钮',
      dismissValue: 'dismissed',
    })
    const p2 = controller.confirm({
      id: 'open-2',
      title: '后续确认项',
      message: '应当无缝呈现',
    })
    await flushUpdates()

    const host = wrapper.find('fluent-dialog').element as HTMLElement
    expect(innerDialog(host)?.open).toBe(true)
    expect(wrapper.find('.vfk-dialog-body__title').text()).toBe('默认按钮项')

    await wrapper.find('.vfk-dialog-body__actions fluent-button').trigger('click')
    await flushUpdates()

    expect(await p1).toBe('dismissed')
    expect(controller.current.value?.id).toBe('open-2')
    expect(wrapper.find('.vfk-dialog-body__title').text()).toBe('后续确认项')
    expect(innerDialog(host)?.open).toBe(true)

    await wrapper.findAll('.vfk-dialog-body__actions fluent-button')[0].trigger('click')
    expect(await p2).toBe(false)
  })
})
