import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { useToaster, VfkToast, VfkToaster } from './index'
import type { VfkToastItem } from './types'

afterEach(() => {
  vi.useRealTimers()
})

describe('VfkToast', () => {
  it('渲染语义、外观与关闭按钮，error 语义使用 alert 角色', () => {
    const wrapper = mount(VfkToast, {
      props: { title: '已保存', body: '更改已同步', intent: 'success', appearance: 'body' },
    })

    const root = wrapper.find('.vfk-toast')
    expect(root.classes()).toEqual(
      expect.arrayContaining(['vfk-toast--success', 'vfk-toast--body']),
    )
    expect(root.attributes('role')).toBe('status')
    expect(root.find('.vfk-toast__title').text()).toBe('已保存')
    expect(root.find('.vfk-toast__body').text()).toBe('更改已同步')
    expect(root.find('.vfk-toast__close').attributes('aria-label')).toBe('关闭')

    const errorWrapper = mount(VfkToast, {
      props: { title: '失败', intent: 'error', closable: false },
    })
    expect(errorWrapper.find('.vfk-toast').attributes('role')).toBe('alert')
    expect(errorWrapper.find('.vfk-toast__close').exists()).toBe(false)
  })

  it('点击关闭按钮与操作插槽正常派发事件', async () => {
    const wrapper = mount(VfkToast, {
      props: { title: '提示' },
      slots: {
        actions: () => [h('button', { type: 'button', class: 'demo-action' }, '撤销')],
      },
    })

    expect(wrapper.find('.vfk-toast__actions').exists()).toBe(true)
    await wrapper.find('.demo-action').trigger('click')
    await wrapper.find('.vfk-toast__close').trigger('click')
    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })
})

describe('VfkToaster', () => {
  it('渲染消息列表、位置样式与 aria-live 容器', () => {
    const items: VfkToastItem[] = [
      { id: 'a', title: '第一条', intent: 'info' },
      { id: 'b', title: '第二条', intent: 'warning', appearance: 'body' },
    ]
    const wrapper = mount(VfkToaster, {
      props: { modelValue: items, position: 'top-center', closeLabel: 'Dismiss' },
    })

    const root = wrapper.find('.vfk-toaster')
    expect(root.classes()).toContain('vfk-toaster--top-center')
    expect(root.attributes('aria-live')).toBe('polite')

    const toasts = wrapper.findAll('.vfk-toast')
    expect(toasts).toHaveLength(2)
    expect(toasts[0].classes()).toContain('vfk-toast--info')
    expect(toasts[1].classes()).toContain('vfk-toast--body')
    expect(toasts[1].find('.vfk-toast__close').attributes('aria-label')).toBe('Dismiss')
  })

  it('点击关闭按钮移除消息并同步 v-model', async () => {
    vi.useFakeTimers()
    const items: VfkToastItem[] = [
      { id: 'a', title: '第一条' },
      { id: 'b', title: '第二条' },
    ]
    const wrapper = mount(VfkToaster, {
      props: { modelValue: items },
    })

    await wrapper.findAll('.vfk-toast')[0].find('.vfk-toast__close').trigger('click')
    expect(wrapper.emitted('dismiss')).toEqual([[{ id: 'a', title: '第一条' }]])
    // 离场动画（200ms）结束后移除并同步 v-model
    vi.advanceTimersByTime(220)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:modelValue')).toEqual([[[{ id: 'b', title: '第二条' }]]])
  })

  it('超时后自动关闭，timeout=0 不自动关闭', async () => {
    vi.useFakeTimers()
    const autoWrapper = mount(VfkToaster, {
      props: { modelValue: [{ id: 'a', title: '自动' }] },
    })

    vi.advanceTimersByTime(3100)
    await autoWrapper.vm.$nextTick()
    // 离场动画后再移除（200ms）
    vi.advanceTimersByTime(220)
    await autoWrapper.vm.$nextTick()
    expect(autoWrapper.emitted('update:modelValue')).toEqual([[[]]])
    autoWrapper.unmount()

    const keepWrapper = mount(VfkToaster, {
      props: { modelValue: [{ id: 'b', title: '常驻', timeout: 0 }] },
    })
    vi.advanceTimersByTime(10000)
    await keepWrapper.vm.$nextTick()
    expect(keepWrapper.emitted('update:modelValue')).toBeUndefined()
    expect(keepWrapper.findAll('.vfk-toast')).toHaveLength(1)
    keepWrapper.unmount()
  })

  it('悬停暂停倒计时，移出后按剩余时间续表', async () => {
    vi.useFakeTimers()
    const wrapper = mount(VfkToaster, {
      props: { modelValue: [{ id: 'a', title: '悬停' }], timeout: 1000 },
      attachTo: document.body,
    })

    const toast = wrapper.find('.vfk-toast')
    await toast.trigger('mouseenter')
    vi.advanceTimersByTime(5000)
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.vfk-toast')).toHaveLength(1)

    await toast.trigger('mouseleave')
    vi.advanceTimersByTime(1100)
    await wrapper.vm.$nextTick()
    vi.advanceTimersByTime(220)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:modelValue')).toEqual([[[]]])
    wrapper.unmount()
  })

  it('pauseOnHover=false 时不暂停倒计时', async () => {
    vi.useFakeTimers()
    const wrapper = mount(VfkToaster, {
      props: { modelValue: [{ id: 'a', title: '不暂停' }], timeout: 1000, pauseOnHover: false },
      attachTo: document.body,
    })

    await wrapper.find('.vfk-toast').trigger('mouseenter')
    vi.advanceTimersByTime(1200)
    await wrapper.vm.$nextTick()
    vi.advanceTimersByTime(220)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:modelValue')).toEqual([[[]]])
    wrapper.unmount()
  })

  it('teleport 开启后挂载到 body', () => {
    const items: VfkToastItem[] = [{ id: 'a', title: '传送' }]
    const wrapper = mount(VfkToaster, {
      props: { modelValue: items, teleport: true },
      attachTo: document.body,
    })

    expect(document.body.querySelectorAll('.vfk-toaster')).toHaveLength(1)
    wrapper.unmount()
  })

  it('自定义插槽渲染单条消息并提供 dismiss', async () => {
    vi.useFakeTimers()
    const items: VfkToastItem[] = [{ id: 'a', title: '自定义' }]
    const wrapper = mount(VfkToaster, {
      props: { modelValue: items },
      slots: {
        default: ({ item, dismiss }: { item: VfkToastItem; dismiss: () => void }) =>
          h('div', { class: 'custom-toast', onClick: dismiss }, item.title),
      },
    })

    expect(wrapper.find('.vfk-toast').exists()).toBe(false)
    expect(wrapper.find('.custom-toast').text()).toBe('自定义')
    await wrapper.find('.custom-toast').trigger('click')
    vi.advanceTimersByTime(220)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:modelValue')).toEqual([[[]]])
  })

  it('非受控模式：未绑定 v-model 时内部维护消息列表', async () => {
    vi.useFakeTimers()
    const wrapper = mount(VfkToaster, {
      props: { modelValue: undefined, timeout: 500 },
      attrs: {},
    })
    // 非受控且无初始消息：内部列表为空，emit 仍可正常工作
    expect(wrapper.findAll('.vfk-toast')).toHaveLength(0)
    wrapper.unmount()
  })
})

describe('useToaster', () => {
  it('快捷方法写入消息数组并返回 id，dismiss 与 clear 可移除', () => {
    const Host = defineComponent({
      setup() {
        const toaster = useToaster()
        const successId = toaster.success('已保存', { body: '更改已同步' })
        toaster.error('失败')
        expect(toaster.toasts.value).toHaveLength(2)
        expect(toaster.toasts.value[0].intent).toBe('success')
        expect(toaster.toasts.value[0].id).toBe(successId)
        expect(String(successId)).toMatch(/^vfk-toast-\d+$/)

        toaster.dismiss(successId)
        expect(toaster.toasts.value.map((item) => item.intent)).toEqual(['error'])

        toaster.clear()
        expect(toaster.toasts.value).toHaveLength(0)
        return () => h('div')
      },
      template: '<div />',
    })

    mount(Host)
  })

  it('toasts 绑定到 VfkToaster 后快捷方法发出可见消息', async () => {
    vi.useFakeTimers()
    const Host = defineComponent({
      components: { VfkToaster },
      setup() {
        const toaster = useToaster()
        toaster.warning('磁盘空间不足', { appearance: 'body' })
        return { toasts: toaster.toasts }
      },
      template: '<VfkToaster v-model="toasts" />',
    })

    const wrapper = mount(Host)
    const toasts = wrapper.findAll('.vfk-toast')
    expect(toasts).toHaveLength(1)
    expect(toasts[0].classes()).toContain('vfk-toast--warning')
    expect(toasts[0].classes()).toContain('vfk-toast--body')
  })
})
