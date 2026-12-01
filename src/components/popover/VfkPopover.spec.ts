import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkButton } from '../button'
import { VfkPopover } from './index'

const mountedWrappers: VueWrapper[] = []

function mountAttached(component: Parameters<typeof mount>[0]) {
  const wrapper = mount(component, { attachTo: document.body })
  mountedWrappers.push(wrapper)
  return wrapper
}

/** 等待打开状态的两个微任务：一次渲染浮层，一次在渲染后测量并定位 */
async function settle() {
  await nextTick()
  await nextTick()
}

afterEach(() => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount()
  }
  vi.useRealTimers()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('VfkPopover', () => {
  it('关闭时只渲染触发元素，并注入 aria 关联属性', () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        template: `
          <VfkPopover aria-label="账户设置">
            <button class="trigger" type="button">账户</button>
            <template #content><p class="content">设置内容</p></template>
          </VfkPopover>
        `,
      }),
    )

    const trigger = wrapper.find('.trigger')
    expect(trigger.attributes('aria-haspopup')).toBe('dialog')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(trigger.attributes('aria-controls')).toBeUndefined()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
  })

  it('点击触发元素开合浮层，并同步 v-model 与 open-change', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        template: `
          <VfkPopover aria-label="账户设置">
            <button class="trigger" type="button">账户</button>
            <template #content><p class="content">设置内容</p></template>
          </VfkPopover>
        `,
      }),
    )
    const popover = wrapper.findComponent(VfkPopover)
    const trigger = wrapper.find('.trigger')

    await trigger.trigger('click')
    await settle()

    const surface = wrapper.find('.vfk-popover__surface')
    expect(surface.exists()).toBe(true)
    expect(surface.attributes('role')).toBe('dialog')
    expect(surface.attributes('aria-label')).toBe('账户设置')
    expect(surface.classes()).toEqual(
      expect.arrayContaining(['vfk-popover__surface--normal', 'vfk-popover__surface--medium']),
    )
    expect(surface.attributes('data-placement')).toBe('bottom-start')
    expect(surface.find('.content').text()).toBe('设置内容')
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(trigger.attributes('aria-controls')).toBe(surface.element.id)
    expect(popover.emitted('update:modelValue')).toEqual([[true]])
    expect(popover.emitted('open-change')?.[0]?.[0]).toBe(true)

    await trigger.trigger('click')
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    expect(popover.emitted('update:modelValue')).toEqual([[true], [false]])
  })

  it('受控模式以 modelValue 为准', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        setup() {
          const open = ref(false)
          return { open }
        },
        template: `
          <div>
            <VfkPopover v-model="open" aria-label="受控浮层">
              <button class="trigger" type="button">开关</button>
              <template #content><p class="content">受控内容</p></template>
            </VfkPopover>
            <span class="state">{{ open }}</span>
          </div>
        `,
      }),
    )

    const state = wrapper.find('.state')
    await wrapper.find('.trigger').trigger('click')
    await settle()
    expect(state.text()).toBe('true')
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)

    ;(wrapper.vm as unknown as { open: boolean }).open = false
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
  })

  it('受控模式父级不回写状态时保持关闭，只发出事件', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        template: `
          <VfkPopover :model-value="false" aria-label="受控浮层">
            <button class="trigger" type="button">开关</button>
            <template #content><p class="content">受控内容</p></template>
          </VfkPopover>
        `,
      }),
    )
    const popover = wrapper.findComponent(VfkPopover)

    await wrapper.find('.trigger').trigger('click')
    await settle()

    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    expect(popover.emitted('update:modelValue')).toEqual([[true]])
    expect(popover.emitted('open-change')?.[0]?.[0]).toBe(true)
  })

  it('受控父级拒绝关闭时，Escape 不移动焦点，等真正关闭后再归还', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        setup() {
          const open = ref(true)
          return { open }
        },
        template: `
          <VfkPopover :model-value="open" aria-label="受控浮层">
            <button class="trigger" type="button">开关</button>
            <template #content><button class="inside" type="button">内部按钮</button></template>
          </VfkPopover>
        `,
      }),
    )

    await settle()
    const inside = wrapper.find('.inside').element as HTMLButtonElement
    inside.focus()
    expect(document.activeElement).toBe(inside)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await settle()

    // 父级没有把 modelValue 改成 false，浮层保持打开，焦点也留在浮层内
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)
    expect(document.activeElement).toBe(inside)

    ;(wrapper.vm as unknown as { open: boolean }).open = false
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    expect(document.activeElement).toBe(wrapper.find('.trigger').element)
  })

  it('触发元素为 VfkButton 时，Escape 关闭后焦点回到自定义元素宿主', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover, VfkButton },
        template: `
          <VfkPopover aria-label="设置">
            <VfkButton class="trigger">打开</VfkButton>
            <template #content><button class="inside" type="button">内部按钮</button></template>
          </VfkPopover>
        `,
      }),
    )

    await wrapper.find('.trigger').trigger('click')
    await settle()
    const inside = wrapper.find('.inside').element as HTMLButtonElement
    inside.focus()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await settle()

    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    expect(document.activeElement).toBe(wrapper.find('.trigger').element)
  })

  it('打开过程中卸载组件不会残留全局监听', async () => {
    const addSpy = vi.spyOn(document, 'addEventListener')
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        template: `
          <VfkPopover aria-label="设置">
            <button class="trigger" type="button">打开</button>
            <template #content><p class="content">内容</p></template>
          </VfkPopover>
        `,
      }),
    )

    ;(wrapper.find('.trigger').element as HTMLButtonElement).click()
    wrapper.unmount()
    const index = mountedWrappers.indexOf(wrapper)
    if (index >= 0) mountedWrappers.splice(index, 1)
    await settle()

    const pointerAdds = addSpy.mock.calls.filter(([type]) => type === 'pointerdown')
    expect(pointerAdds).toHaveLength(0)
  })

  it('按 Escape 关闭浮层并把焦点还给触发元素', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        template: `
          <VfkPopover aria-label="设置">
            <button class="trigger" type="button">打开</button>
            <template #content><button class="inside" type="button">内部按钮</button></template>
          </VfkPopover>
        `,
      }),
    )
    const popover = wrapper.findComponent(VfkPopover)

    await wrapper.find('.trigger').trigger('click')
    await settle()

    const inside = wrapper.find('.inside').element as HTMLButtonElement
    inside.focus()
    expect(document.activeElement).toBe(inside)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await settle()

    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    expect(document.activeElement).toBe(wrapper.find('.trigger').element)
    expect(popover.emitted('open-change')?.at(-1)?.[0]).toBe(false)
  })

  it('点击浮层与触发元素之外的区域关闭', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        template: `
          <VfkPopover aria-label="设置">
            <button class="trigger" type="button">打开</button>
            <template #content><p class="content">内容</p></template>
          </VfkPopover>
        `,
      }),
    )
    const popover = wrapper.findComponent(VfkPopover)

    await wrapper.find('.trigger').trigger('click')
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)

    document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    expect(popover.emitted('open-change')?.at(-1)?.[0]).toBe(false)
  })

  it('渲染箭头、外观尺寸类名，并支持挂载到 body', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        template: `
          <VfkPopover
            aria-label="品牌浮层"
            appearance="brand"
            size="large"
            placement="end"
            with-arrow
            teleport
          >
            <button class="trigger" type="button">打开</button>
            <template #content><p class="content">品牌内容</p></template>
          </VfkPopover>
        `,
      }),
    )

    await wrapper.find('.trigger').trigger('click')
    await settle()

    const surface = document.querySelector<HTMLElement>('.vfk-popover__surface')
    expect(surface).not.toBeNull()
    expect(surface?.parentElement).toBe(document.body)
    expect(surface?.classList.contains('vfk-popover__surface--brand')).toBe(true)
    expect(surface?.classList.contains('vfk-popover__surface--large')).toBe(true)
    expect(surface?.querySelector('.vfk-popover__arrow')).not.toBeNull()
    expect(surface?.getAttribute('data-placement')).toBe('right')
  })

  it('首选方位空间不足时翻转到相反方向', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(200)
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(120)

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        template: `
          <VfkPopover aria-label="设置" placement="bottom-start">
            <button class="trigger" type="button">打开</button>
            <template #content><p class="content">内容</p></template>
          </VfkPopover>
        `,
      }),
    )

    const trigger = wrapper.find('.vfk-popover__trigger').element as HTMLElement
    trigger.getBoundingClientRect = () =>
      ({
        top: 700,
        bottom: 730,
        left: 100,
        right: 180,
        width: 80,
        height: 30,
        x: 100,
        y: 700,
        toJSON: () => ({}),
      }) as DOMRect

    await wrapper.find('.trigger').trigger('click')
    await settle()

    const surface = wrapper.find('.vfk-popover__surface')
    expect(surface.attributes('data-placement')).toBe('top-start')
    expect(surface.attributes('style')).toContain('top: 576px')
  })

  it('openOnHover 悬停打开，移出后延迟关闭', async () => {
    vi.useFakeTimers()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        template: `
          <VfkPopover aria-label="悬停浮层" open-on-hover>
            <button class="trigger" type="button">悬停</button>
            <template #content><p class="content">悬停内容</p></template>
          </VfkPopover>
        `,
      }),
    )

    const trigger = wrapper.find('.vfk-popover__trigger')
    await trigger.trigger('mouseenter')
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)

    await trigger.trigger('mouseleave')
    vi.advanceTimersByTime(250)
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
  })

  it('openOnHover 下焦点从浮层移出后按悬停规则关闭', async () => {
    vi.useFakeTimers()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        template: `
          <div>
            <VfkPopover aria-label="悬停浮层" open-on-hover>
              <button class="trigger" type="button" @click="() => {}">悬停</button>
              <template #content><button class="inside" type="button">内部按钮</button></template>
            </VfkPopover>
            <button class="outside" type="button">外部</button>
          </div>
        `,
      }),
    )

    await wrapper.find('.vfk-popover__trigger').trigger('mouseenter')
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)

    const inside = wrapper.find('.inside').element as HTMLButtonElement
    inside.focus()
    // 用鼠标打开后点击浮层里的按钮，再将焦点移到外部元素
    ;(wrapper.find('.outside').element as HTMLButtonElement).focus()
    await settle()
    vi.advanceTimersByTime(250)
    await settle()

    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
  })

  it('content 插槽作用域提供 close()', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        template: `
          <VfkPopover aria-label="设置">
            <button class="trigger" type="button">打开</button>
            <template #content="{ close }">
              <button class="close" type="button" @click="close">完成</button>
            </template>
          </VfkPopover>
        `,
      }),
    )

    await wrapper.find('.trigger').trigger('click')
    await settle()
    await wrapper.find('.close').trigger('click')
    await settle()

    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
  })
})
