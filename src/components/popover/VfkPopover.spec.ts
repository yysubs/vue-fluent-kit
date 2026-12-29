import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkButton } from '../button'
import { VfkSearchBox } from '../search-box'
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

  it('嵌套在先注册 document 冒泡监听的自定义弹窗内时，Escape 仅先关浮层', async () => {
    const modalOpen = ref(true)
    const onDocumentKeydown = vi.fn((event: KeyboardEvent) => {
      if (!modalOpen.value || event.key !== 'Escape' || event.defaultPrevented) return
      modalOpen.value = false
    })
    document.addEventListener('keydown', onDocumentKeydown)

    try {
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkPopover },
          setup: () => ({ modalOpen }),
          template: `
            <div v-if="modalOpen" role="dialog" class="outer-modal">
              <VfkPopover aria-label="内部浮层">
                <button class="trigger" type="button">打开浮层</button>
                <template #content><button class="inside" type="button">内部按钮</button></template>
              </VfkPopover>
            </div>
          `,
        }),
      )

      await wrapper.find('.trigger').trigger('click')
      await settle()
      expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)

      const firstEsc = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
      ;(wrapper.find('.inside').element as HTMLButtonElement).dispatchEvent(firstEsc)
      await settle()

      expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
      expect(modalOpen.value).toBe(true)
      expect(firstEsc.defaultPrevented).toBe(true)
      expect(onDocumentKeydown).not.toHaveBeenCalled()

      // 第二次 Escape 正常关闭外层弹窗
      ;(wrapper.find('.trigger').element as HTMLButtonElement).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      )
      await settle()
      expect(modalOpen.value).toBe(false)
      expect(onDocumentKeydown).toHaveBeenCalledTimes(1)
    } finally {
      document.removeEventListener('keydown', onDocumentKeydown)
    }
  })

  it('嵌套在容器级 keydown 弹窗内时，焦点在浮层内按 Escape 不穿透外层容器', async () => {
    const outerKeydown = vi.fn()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        setup: () => ({ outerKeydown }),
        template: `
          <div class="outer-container" @keydown="outerKeydown">
            <VfkPopover aria-label="内部浮层">
              <button class="trigger" type="button">打开</button>
              <template #content><button class="inside" type="button">内部按钮</button></template>
            </VfkPopover>
          </div>
        `,
      }),
    )

    await wrapper.find('.trigger').trigger('click')
    await settle()
    const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    ;(wrapper.find('.inside').element as HTMLButtonElement).dispatchEvent(esc)
    await settle()

    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    expect(esc.defaultPrevented).toBe(true)
    expect(outerKeydown).not.toHaveBeenCalled()
  })

  it('多层 VfkPopover（含 teleport）按后开先关顺序依次关闭', async () => {
    const outerOpen = ref(false)
    const innerOpen = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        setup: () => ({ outerOpen, innerOpen }),
        template: `
          <VfkPopover v-model="outerOpen" aria-label="外层">
            <button class="outer-trigger" type="button">外层</button>
            <template #content>
              <VfkPopover v-model="innerOpen" teleport aria-label="内层">
                <button class="inner-trigger" type="button">内层</button>
                <template #content><p class="inner-content">内层内容</p></template>
              </VfkPopover>
            </template>
          </VfkPopover>
        `,
      }),
    )

    outerOpen.value = true
    await settle()
    innerOpen.value = true
    await settle()
    expect(document.body.querySelector('.inner-content')).not.toBeNull()

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    )
    await settle()
    expect(innerOpen.value).toBe(false)
    expect(outerOpen.value).toBe(true)

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    )
    await settle()
    expect(outerOpen.value).toBe(false)
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
  })

  it('浮层内嵌有值的 VfkSearchBox 时按 Escape 仅清空搜索框，不关闭浮层', async () => {
    const keyword = ref('abc')
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover, VfkSearchBox },
        setup: () => ({ keyword }),
        template: `
          <VfkPopover aria-label="搜索浮层">
            <button class="trigger" type="button">搜索</button>
            <template #content>
              <VfkSearchBox v-model="keyword" class="search" />
            </template>
          </VfkPopover>
        `,
      }),
    )

    await wrapper.find('.trigger').trigger('click')
    await settle()
    const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    wrapper.find('.search').element.dispatchEvent(esc)
    await settle()

    expect(keyword.value).toBe('')
    expect(esc.defaultPrevented).toBe(true)
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)
  })

  it('IME 组合态与已 preventDefault 的 Escape 不关闭浮层', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        template: `
          <VfkPopover aria-label="浮层">
            <button class="trigger" type="button">打开</button>
            <template #content><button class="inside" type="button">内容</button></template>
          </VfkPopover>
        `,
      }),
    )

    await wrapper.find('.trigger').trigger('click')
    await settle()
    const inside = wrapper.find('.inside').element as HTMLButtonElement

    inside.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
        isComposing: true,
      }),
    )
    const prevented = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    })
    prevented.preventDefault()
    inside.dispatchEvent(prevented)
    await settle()

    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)
  })

  it('同级 VfkPopover 互斥关闭时不抢回原触发元素焦点', async () => {
    const openA = ref(false)
    const openB = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        setup: () => ({ openA, openB }),
        template: `
          <div>
            <VfkPopover v-model="openA" aria-label="浮层 A">
              <button class="trigger-a" type="button">A</button>
              <template #content><button class="inside-a" type="button">A 内容</button></template>
            </VfkPopover>
            <VfkPopover v-model="openB" aria-label="浮层 B">
              <button class="trigger-b" type="button">B</button>
              <template #content><p class="inside-b">B 内容</p></template>
            </VfkPopover>
          </div>
        `,
      }),
    )

    openA.value = true
    await settle()
    const insideA = wrapper.find('.inside-a').element as HTMLButtonElement
    insideA.focus()
    expect(document.activeElement).toBe(insideA)

    const triggerB = wrapper.find('.trigger-b').element as HTMLButtonElement
    triggerB.focus()
    openB.value = true
    await settle()

    expect(openA.value).toBe(false)
    expect(openB.value).toBe(true)
    expect(document.activeElement).toBe(triggerB)
  })

  it('受控 VfkPopover 被互斥请求关闭但父级阻止时，后续 Escape 关闭仍能归还焦点', async () => {
    const openA = ref(true)
    const openB = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        setup: () => ({ openA, openB }),
        template: `
          <div>
            <VfkPopover :model-value="openA" aria-label="受控浮层 A">
              <button class="trigger-a" type="button">A</button>
              <template #content><button class="inside-a" type="button">A 内容</button></template>
            </VfkPopover>
            <VfkPopover v-model="openB" aria-label="浮层 B">
              <button class="trigger-b" type="button">B</button>
              <template #content><p class="inside-b">B 内容</p></template>
            </VfkPopover>
          </div>
        `,
      }),
    )

    await settle()
    const triggerA = wrapper.find('.trigger-a').element as HTMLButtonElement
    const insideA = wrapper.find('.inside-a').element as HTMLButtonElement
    insideA.focus()
    expect(document.activeElement).toBe(insideA)

    // 打开 B 触发对 A 的互斥关闭，但 A 为单向 :model-value 未回写，保持打开
    openB.value = true
    await settle()
    expect(openA.value).toBe(true)
    expect(wrapper.find('.inside-a').exists()).toBe(true)

    // 之后父级按 Escape 正常关闭 A，suppressFocusReturn 不应残留，焦点需归还 triggerA
    insideA.focus()
    openA.value = false
    await settle()
    expect(wrapper.find('.inside-a').exists()).toBe(false)
    expect(document.activeElement).toBe(triggerA)
  })

  it('支持 surfaceClass 与 surfaceStyle（开启 teleport 时同样生效且保留内部定位）', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkPopover },
        template: `
          <VfkPopover
            :model-value="true"
            teleport
            surface-class="custom-pop-surface"
            :surface-style="{ minWidth: '240px', top: '999px' }"
            aria-label="定制表面"
          >
            <button class="trigger" type="button">触发</button>
            <template #content><p>定制内容</p></template>
          </VfkPopover>
        `,
      }),
    )

    await settle()
    const surface = document.body.querySelector('.vfk-popover__surface') as HTMLElement | null
    expect(surface).not.toBeNull()
    expect(surface?.classList.contains('custom-pop-surface')).toBe(true)
    expect(surface?.style.minWidth).toBe('240px')
    // 组件计算的 top 优先级高于外部 surfaceStyle
    expect(surface?.style.top).not.toBe('999px')
    expect(surface?.style.visibility).toBe('visible')
    wrapper.unmount()
  })

  it('openOnClick=false 时点击触发器不切换，配合 openOnHover 与 hoverCloseDelay 正常工作', async () => {
    vi.useFakeTimers()
    try {
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkPopover },
          template: `
            <VfkPopover
              :open-on-click="false"
              open-on-hover
              :hover-close-delay="450"
              aria-label="悬停浮层"
            >
              <button class="trigger" type="button">悬停</button>
              <template #content><p>仅悬停打开</p></template>
            </VfkPopover>
          `,
        }),
      )

      await wrapper.find('.trigger').trigger('click')
      await nextTick()
      expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)

      await wrapper.find('.vfk-popover__trigger').trigger('mouseenter')
      await nextTick()
      expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)

      await wrapper.find('.vfk-popover__trigger').trigger('mouseleave')
      vi.advanceTimersByTime(300)
      await nextTick()
      expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)

      vi.advanceTimersByTime(150)
      await nextTick()
      expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    } finally {
      vi.useRealTimers()
    }
  })

  it('hoverCloseDelay 设为负值时回落到默认 200ms', async () => {
    vi.useFakeTimers()
    try {
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkPopover },
          template: `
            <VfkPopover open-on-hover :hover-close-delay="-50" aria-label="回落延迟">
              <button class="trigger" type="button">触发</button>
              <template #content><p>内容</p></template>
            </VfkPopover>
          `,
        }),
      )

      await wrapper.find('.vfk-popover__trigger').trigger('mouseenter')
      await nextTick()
      expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)

      await wrapper.find('.vfk-popover__trigger').trigger('mouseleave')
      vi.advanceTimersByTime(150)
      await nextTick()
      expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)

      vi.advanceTimersByTime(50)
      await nextTick()
      expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    } finally {
      vi.useRealTimers()
    }
  })
})
