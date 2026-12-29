import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { useMessageBubble, VfkMessageBubble, type MessageBubbleCloseReason } from './index'

const mountedWrappers: VueWrapper[] = []

function mountAttached(component: Parameters<typeof mount>[0]) {
  const wrapper = mount(component, { attachTo: document.body })
  mountedWrappers.push(wrapper)
  return wrapper
}

async function flushTicks(count = 4) {
  for (let i = 0; i < count; i += 1) {
    await nextTick()
  }
}

function makeAnchor(rect: Partial<DOMRect> = {}): HTMLButtonElement {
  const btn = document.createElement('button')
  btn.textContent = '锚点'
  btn.getBoundingClientRect = () =>
    ({
      left: 200,
      top: 200,
      width: 80,
      height: 32,
      right: 280,
      bottom: 232,
      x: 200,
      y: 200,
      toJSON: () => ({}),
      ...rect,
    }) as DOMRect
  document.body.appendChild(btn)
  return btn
}

afterEach(() => {
  vi.useRealTimers()
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount()
  }
  document.body.replaceChildren()
})

describe('VfkMessageBubble / useMessageBubble', () => {
  it('支持 DOM 元素、矩形与坐标点锚定，并在元素已断连时保持隐藏', async () => {
    const anchorEl = makeAnchor()
    const open = ref(true)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkMessageBubble },
        setup: () => ({ open, anchorEl }),
        template: `<VfkMessageBubble v-model="open" :anchor="anchorEl" message="已复制" placement="top" />`,
      }),
    )

    await flushTicks()
    const bubble = document.body.querySelector('.vfk-message-bubble') as HTMLElement | null
    expect(bubble).not.toBeNull()
    expect(bubble?.textContent?.trim()).toBe('已复制')
    expect(bubble?.getAttribute('data-placement')).toBe('top')
    expect(bubble?.style.visibility).toBe('visible')

    wrapper.unmount()

    const pointWrapper = mountAttached(
      defineComponent({
        components: { VfkMessageBubble },
        setup: () => ({ open: ref(true), point: { x: 150, y: 180 } }),
        template: `<VfkMessageBubble v-model="open" :anchor="point" message="坐标锚点" />`,
      }),
    )
    await flushTicks()
    expect(document.body.querySelector('.vfk-message-bubble')?.textContent?.trim()).toBe('坐标锚点')
    pointWrapper.unmount()

    const rectWrapper = mountAttached(
      defineComponent({
        components: { VfkMessageBubble },
        setup: () => ({ open: ref(true), rect: { left: 40, top: 80, width: 60, height: 24 } }),
        template: `<VfkMessageBubble v-model="open" :anchor="rect" message="矩形锚点" />`,
      }),
    )
    await flushTicks()
    expect(document.body.querySelector('.vfk-message-bubble')?.textContent?.trim()).toBe('矩形锚点')
    rectWrapper.unmount()

    const detached = document.createElement('div')
    mountAttached(
      defineComponent({
        components: { VfkMessageBubble },
        setup: () => ({ open: ref(true), detached }),
        template: `<VfkMessageBubble v-model="open" :anchor="detached" message="断连" />`,
      }),
    )
    await flushTicks()
    expect(document.body.querySelector('.vfk-message-bubble')).toBeNull()
  })

  it('五档语义色映射到对应类名与无障碍 role', async () => {
    const intents = ['neutral', 'info', 'success', 'warning', 'error'] as const
    for (const intent of intents) {
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkMessageBubble },
          setup: () => ({ open: ref(true), point: { x: 100, y: 100 }, intent }),
          template: `<VfkMessageBubble v-model="open" :anchor="point" :intent="intent" :message="intent" :teleport="false" />`,
        }),
      )
      await flushTicks()
      const bubble = wrapper.find('.vfk-message-bubble')
      expect(bubble.classes()).toContain(`vfk-message-bubble--${intent}`)
      const expectedRole = intent === 'warning' || intent === 'error' ? 'alert' : 'status'
      expect(bubble.attributes('role')).toBe(expectedRole)
      wrapper.unmount()
    }
  })

  it('支持默认 1800ms 自动关闭、duration=0 常驻及 triggerKey 重置倒计时', async () => {
    vi.useFakeTimers()
    const open = ref(true)
    const triggerKey = ref(1)
    const reasons: MessageBubbleCloseReason[] = []
    mountAttached(
      defineComponent({
        components: { VfkMessageBubble },
        setup: () => ({
          open,
          triggerKey,
          point: { x: 120, y: 120 },
          onClose: (reason: MessageBubbleCloseReason) => reasons.push(reason),
        }),
        template: `<VfkMessageBubble v-model="open" :anchor="point" :trigger-key="triggerKey" message="定时" @close="onClose" />`,
      }),
    )

    await flushTicks()
    vi.advanceTimersByTime(1000)
    expect(open.value).toBe(true)

    triggerKey.value = 2
    await flushTicks()
    vi.advanceTimersByTime(1000)
    expect(open.value).toBe(true)

    vi.advanceTimersByTime(800)
    expect(open.value).toBe(false)
    expect(reasons).toEqual(['timeout'])

    const stickyOpen = ref(true)
    mountAttached(
      defineComponent({
        components: { VfkMessageBubble },
        setup: () => ({ open: stickyOpen, point: { x: 120, y: 120 } }),
        template: `<VfkMessageBubble v-model="open" :anchor="point" :duration="0" message="常驻" />`,
      }),
    )
    await flushTicks()
    vi.advanceTimersByTime(10_000)
    expect(stickyOpen.value).toBe(true)
  })

  it('支持全局交互收起、内部点击不收起及 Escape 栈集成', async () => {
    const open = ref(true)
    const reasons: MessageBubbleCloseReason[] = []
    mountAttached(
      defineComponent({
        components: { VfkMessageBubble },
        setup: () => ({
          open,
          point: { x: 150, y: 150 },
          onClose: (reason: MessageBubbleCloseReason) => reasons.push(reason),
        }),
        template: `<VfkMessageBubble v-model="open" :anchor="point" :duration="0" message="交互" @close="onClose" />`,
      }),
    )
    await flushTicks()

    const bubble = document.body.querySelector('.vfk-message-bubble') as HTMLElement
    bubble.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(open.value).toBe(true)

    // 纯修饰键不应关闭
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', bubbles: true }))
    expect(open.value).toBe(true)

    document.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flushTicks()
    expect(open.value).toBe(false)
    expect(reasons).toEqual(['interact'])

    open.value = true
    await flushTicks()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await flushTicks()
    expect(open.value).toBe(false)
    expect(reasons).toEqual(['interact', 'escape'])
  })

  it('closeOnInteract=false 时忽略外部点击与滚动收起，滚动期间重新定位', async () => {
    const anchor = makeAnchor({ left: 100, top: 200, width: 80, height: 32, right: 180, bottom: 232 })
    const open = ref(true)
    const reasons: MessageBubbleCloseReason[] = []
    mountAttached(
      defineComponent({
        components: { VfkMessageBubble },
        setup: () => ({
          open,
          anchor,
          onClose: (reason: MessageBubbleCloseReason) => reasons.push(reason),
        }),
        template: `<VfkMessageBubble v-model="open" :anchor="anchor" :duration="0" :close-on-interact="false" message="不随交互关闭" @close="onClose" />`,
      }),
    )
    await flushTicks()

    const bubble = document.body.querySelector('.vfk-message-bubble') as HTMLElement
    const initialTop = bubble.style.top
    anchor.getBoundingClientRect = () =>
      ({
        left: 100,
        top: 260,
        width: 80,
        height: 32,
        right: 180,
        bottom: 292,
        x: 100,
        y: 260,
        toJSON: () => ({}),
      }) as DOMRect

    document.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    window.dispatchEvent(new Event('scroll'))
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }))
    await flushTicks()
    expect(open.value).toBe(true)
    expect(reasons).toEqual([])
    expect(bubble.style.top).not.toBe(initialTop)
    expect(Number.parseFloat(bubble.style.top)).toBe(Number.parseFloat(initialTop) + 60)
  })

  it('打开态下 message / triggerKey 变化时重新定位，且切换 anchor 后立即关闭不重绑监听', async () => {
    let rectTop = 200
    const makeDynamicAnchor = () => {
      const btn = makeAnchor({ top: rectTop, bottom: rectTop + 32, y: rectTop })
      btn.getBoundingClientRect = () =>
        ({
          left: 200,
          top: rectTop,
          width: 80,
          height: 32,
          right: 280,
          bottom: rectTop + 32,
          x: 200,
          y: rectTop,
          toJSON: () => ({}),
        }) as DOMRect
      return btn
    }

    const anchor = ref<HTMLButtonElement>(makeDynamicAnchor())
    const open = ref(true)
    const message = ref('初始')
    const triggerKey = ref(1)
    mountAttached(
      defineComponent({
        components: { VfkMessageBubble },
        setup: () => ({ open, anchor, message, triggerKey }),
        template: `<VfkMessageBubble v-model="open" :anchor="anchor" :message="message" :trigger-key="triggerKey" :duration="0" />`,
      }),
    )
    await flushTicks()

    const bubble = document.body.querySelector('.vfk-message-bubble') as HTMLElement
    const initialTop = Number.parseFloat(bubble.style.top)

    rectTop = 240
    message.value = '更新文案'
    await flushTicks()
    expect(Number.parseFloat(bubble.style.top)).toBe(initialTop + 40)

    rectTop = 290
    triggerKey.value = 2
    await flushTicks()
    expect(Number.parseFloat(bubble.style.top)).toBe(initialTop + 90)

    const addSpy = vi.spyOn(window, 'addEventListener')
    try {
      anchor.value = makeDynamicAnchor()
      open.value = false
      await flushTicks()
      const attachedAfterClose = addSpy.mock.calls.filter(
        ([eventName]) => eventName === 'resize' || eventName === 'scroll',
      )
      expect(attachedAfterClose).toEqual([])
      expect(document.body.querySelector('.vfk-message-bubble')).toBeNull()
    } finally {
      addSpy.mockRestore()
    }
  })

  it('useMessageBubble 提供语义快捷方法、bubbleProps 绑定与 hide()', async () => {
    const bubble = useMessageBubble()
    const anchor = makeAnchor()
    mountAttached(
      defineComponent({
        components: { VfkMessageBubble },
        setup: () => ({ bubbleProps: bubble.bubbleProps }),
        template: `<VfkMessageBubble v-bind="bubbleProps" />`,
      }),
    )

    bubble.success('保存成功', { anchor, duration: 0, surfaceClass: 'custom-bubble', surfaceStyle: { letterSpacing: '1px' } })
    await flushTicks()
    const node = document.body.querySelector('.vfk-message-bubble') as HTMLElement
    expect(node.classList.contains('vfk-message-bubble--success')).toBe(true)
    expect(node.classList.contains('custom-bubble')).toBe(true)
    expect(node.style.letterSpacing).toBe('1px')
    expect(node.textContent?.trim()).toBe('保存成功')

    bubble.error('操作失败', { anchor, duration: 0 })
    await flushTicks()
    expect(document.body.querySelector('.vfk-message-bubble--error')?.textContent?.trim()).toBe('操作失败')

    bubble.hide()
    await flushTicks()
    expect(document.body.querySelector('.vfk-message-bubble')).toBeNull()
  })
})
