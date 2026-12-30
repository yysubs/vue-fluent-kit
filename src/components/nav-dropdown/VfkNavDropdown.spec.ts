import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkNavDropdown, VfkNavDropdownItem } from './index'

const mountedWrappers: VueWrapper[] = []

function mountAttached(component: Parameters<typeof mount>[0]) {
  const wrapper = mount(component, { attachTo: document.body })
  mountedWrappers.push(wrapper)
  return wrapper
}

function dispatchPointerDown(target: HTMLElement, pointerType: string) {
  const EventCtor = typeof PointerEvent !== 'undefined' ? PointerEvent : MouseEvent
  const event = new EventCtor('pointerdown', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'pointerType', { value: pointerType })
  target.dispatchEvent(event)
}

function dispatchClick(target: HTMLElement, detail = 1) {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true, detail })
  target.dispatchEvent(event)
  return event
}

afterEach(() => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount()
  }
  vi.useRealTimers()
})

describe('VfkNavDropdown', () => {
  it('传入 href 时渲染原生 <a> 并映射 active / target / rel 与 aria 关联，未传时渲染 <button>', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDropdown, VfkNavDropdownItem },
        template: `
          <div>
            <VfkNavDropdown label="资产" href="/assets" target="_blank" active>
              <VfkNavDropdownItem href="/assets/stats">统计</VfkNavDropdownItem>
            </VfkNavDropdown>
            <VfkNavDropdown label="工具">
              <VfkNavDropdownItem>导出</VfkNavDropdownItem>
            </VfkNavDropdown>
          </div>
        `,
      }),
    )

    const link = wrapper.find('a.vfk-nav-dropdown__trigger')
    expect(link.exists()).toBe(true)
    expect(link.attributes('href')).toBe('/assets')
    expect(link.attributes('rel')).toBe('noopener noreferrer')
    expect(link.attributes('aria-current')).toBe('page')
    expect(link.attributes('aria-expanded')).toBe('false')

    const button = wrapper.find('button.vfk-nav-dropdown__trigger')
    expect(button.exists()).toBe(true)
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('aria-expanded')).toBe('false')
  })

  it('桌面端悬停展开，点击一级链接不阻止跳转并收起面板', async () => {
    const triggerClicks: MouseEvent[] = []
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDropdown, VfkNavDropdownItem },
        setup: () => ({ onTriggerClick: (event: MouseEvent) => triggerClicks.push(event) }),
        template: `
          <VfkNavDropdown label="资产" href="/assets" @trigger-click="onTriggerClick">
            <VfkNavDropdownItem href="/assets/stats">统计</VfkNavDropdownItem>
          </VfkNavDropdown>
        `,
      }),
    )

    const triggerWrap = wrapper.find('.vfk-popover__trigger')
    const link = wrapper.find('a.vfk-nav-dropdown__trigger').element as HTMLAnchorElement
    let preventedByComponent = false
    link.addEventListener('click', (event) => {
      preventedByComponent = event.defaultPrevented
      // 阻止 jsdom 实际导航报错，但保留是否已被组件拦截的判断
      if (!event.defaultPrevented) {
        event.preventDefault()
      }
    })

    await triggerWrap.trigger('mouseenter')
    await nextTick()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(true)
    expect(link.getAttribute('aria-expanded')).toBe('true')
    expect(link.getAttribute('aria-controls')).toBe(
      wrapper.find('.vfk-nav-dropdown__surface').attributes('id'),
    )

    dispatchPointerDown(link, 'mouse')
    dispatchClick(link, 1)
    await nextTick()

    expect(preventedByComponent).toBe(false)
    expect(triggerClicks).toHaveLength(1)
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(false)
  })

  it('触屏端首次点击链接先展开（即使中间触发了模拟 mouseenter），再次点击放行跳转', async () => {
    const triggerClicks: MouseEvent[] = []
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDropdown, VfkNavDropdownItem },
        setup: () => ({ onTriggerClick: (event: MouseEvent) => triggerClicks.push(event) }),
        template: `
          <VfkNavDropdown label="资产" href="/assets" @trigger-click="onTriggerClick">
            <VfkNavDropdownItem href="/assets/stats">统计</VfkNavDropdownItem>
          </VfkNavDropdown>
        `,
      }),
    )

    const triggerWrap = wrapper.find('.vfk-popover__trigger')
    const link = wrapper.find('a.vfk-nav-dropdown__trigger').element as HTMLAnchorElement

    dispatchPointerDown(link, 'touch')
    await triggerWrap.trigger('mouseenter')
    await nextTick()
    const firstClick = dispatchClick(link, 1)
    await nextTick()

    expect(firstClick.defaultPrevented).toBe(true)
    expect(triggerClicks).toHaveLength(0)
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(true)

    let preventedOnSecondTap = false
    link.addEventListener('click', (event) => {
      preventedOnSecondTap = event.defaultPrevented
      event.preventDefault()
    })
    dispatchPointerDown(link, 'touch')
    const secondClick = dispatchClick(link, 1)
    await nextTick()

    expect(preventedOnSecondTap).toBe(false)
    expect(secondClick).toBeDefined()
    expect(triggerClicks).toHaveLength(1)
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(false)
  })

  it('touchFirstTapOpens=false 时触屏首次点击直接放行跳转', async () => {
    const triggerClicks: MouseEvent[] = []
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDropdown, VfkNavDropdownItem },
        setup: () => ({ onTriggerClick: (event: MouseEvent) => triggerClicks.push(event) }),
        template: `
          <VfkNavDropdown
            label="资产"
            href="/assets"
            :touch-first-tap-opens="false"
            @trigger-click="onTriggerClick"
          >
            <VfkNavDropdownItem href="/assets/stats">统计</VfkNavDropdownItem>
          </VfkNavDropdown>
        `,
      }),
    )

    const link = wrapper.find('a.vfk-nav-dropdown__trigger').element as HTMLAnchorElement
    let preventedByComponent = false
    link.addEventListener('click', (event) => {
      preventedByComponent = event.defaultPrevented
      event.preventDefault()
    })

    dispatchPointerDown(link, 'touch')
    dispatchClick(link, 1)
    await nextTick()

    expect(preventedByComponent).toBe(false)
    expect(triggerClicks).toHaveLength(1)
  })

  it('自定义 #trigger 链接插槽在触屏首点拦截业务点击并展开，二点放行', async () => {
    const onLinkClick = vi.fn((event: MouseEvent) => event.preventDefault())
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDropdown, VfkNavDropdownItem },
        setup: () => ({ onLinkClick }),
        template: `
          <VfkNavDropdown label="资产">
            <template #trigger>
              <a href="/assets" class="custom-router-link" @click="onLinkClick">资产总览</a>
            </template>
            <VfkNavDropdownItem href="/assets/stats">统计</VfkNavDropdownItem>
          </VfkNavDropdown>
        `,
      }),
    )

    const link = wrapper.find('.custom-router-link').element as HTMLAnchorElement
    dispatchPointerDown(link, 'touch')
    const first = dispatchClick(link, 1)
    await nextTick()

    expect(first.defaultPrevented).toBe(true)
    expect(onLinkClick).not.toHaveBeenCalled()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(true)

    dispatchPointerDown(link, 'touch')
    dispatchClick(link, 1)
    await nextTick()

    expect(onLinkClick).toHaveBeenCalledTimes(1)
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(false)
  })

  it('同级多个 VfkNavDropdown 展开时自动互斥', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDropdown, VfkNavDropdownItem },
        template: `
          <div>
            <VfkNavDropdown class="group-a" label="分组 A">
              <VfkNavDropdownItem>A1</VfkNavDropdownItem>
            </VfkNavDropdown>
            <VfkNavDropdown class="group-b" label="分组 B">
              <VfkNavDropdownItem>B1</VfkNavDropdownItem>
            </VfkNavDropdown>
          </div>
        `,
      }),
    )

    await wrapper.find('.group-a .vfk-popover__trigger').trigger('mouseenter')
    await nextTick()
    expect(wrapper.find('.group-a .vfk-nav-dropdown__surface').exists()).toBe(true)
    expect(wrapper.find('.group-b .vfk-nav-dropdown__surface').exists()).toBe(false)

    await wrapper.find('.group-b .vfk-popover__trigger').trigger('mouseenter')
    await nextTick()
    await nextTick()
    expect(wrapper.find('.group-a .vfk-nav-dropdown__surface').exists()).toBe(false)
    expect(wrapper.find('.group-b .vfk-nav-dropdown__surface').exists()).toBe(true)
  })

  it('下拉项支持原生链接、按钮、禁用与 closeOnSelect 控制', async () => {
    const closeOnSelect = ref(true)
    const clicked = vi.fn()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDropdown, VfkNavDropdownItem },
        setup: () => ({ closeOnSelect, clicked }),
        template: `
          <VfkNavDropdown label="更多" :close-on-select="closeOnSelect">
            <VfkNavDropdownItem href="/docs" description="使用说明" active>文档</VfkNavDropdownItem>
            <VfkNavDropdownItem href="/disabled" disabled @click="clicked">禁用链接</VfkNavDropdownItem>
            <VfkNavDropdownItem @click="clicked">操作项</VfkNavDropdownItem>
          </VfkNavDropdown>
        `,
      }),
    )

    await wrapper.find('button.vfk-nav-dropdown__trigger').trigger('click')
    await nextTick()

    const linkItem = wrapper.find('a.vfk-nav-dropdown__item')
    expect(linkItem.attributes('aria-current')).toBe('page')
    expect(linkItem.find('.vfk-nav-dropdown__item-desc').text()).toBe('使用说明')

    const disabledLink = wrapper.find('span[role="link"].vfk-nav-dropdown__item--disabled')
    expect(disabledLink.attributes('aria-disabled')).toBe('true')
    await disabledLink.trigger('click')
    expect(clicked).not.toHaveBeenCalled()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(true)

    await wrapper.find('button.vfk-nav-dropdown__item').trigger('click')
    await nextTick()
    expect(clicked).toHaveBeenCalledTimes(1)
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(false)

    closeOnSelect.value = false
    await wrapper.find('button.vfk-nav-dropdown__trigger').trigger('click')
    await nextTick()
    await wrapper.find('button.vfk-nav-dropdown__item').trigger('click')
    await nextTick()
    expect(clicked).toHaveBeenCalledTimes(2)
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(true)
  })

  it('键盘 ArrowDown 打开并聚焦首项，方向键 / Home / End 跳过禁用项，Escape 关闭并归还焦点', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDropdown, VfkNavDropdownItem },
        template: `
          <VfkNavDropdown label="导航">
            <VfkNavDropdownItem class="item-1">项 1</VfkNavDropdownItem>
            <VfkNavDropdownItem class="item-2" disabled>项 2</VfkNavDropdownItem>
            <VfkNavDropdownItem class="item-3">项 3</VfkNavDropdownItem>
          </VfkNavDropdown>
        `,
      }),
    )

    const trigger = wrapper.find('button.vfk-nav-dropdown__trigger')
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    await nextTick()
    await nextTick()

    const surface = wrapper.find('.vfk-nav-dropdown__surface').element as HTMLElement
    const item1 = wrapper.find('.item-1').element as HTMLElement
    const item3 = wrapper.find('.item-3').element as HTMLElement
    expect(surface.style.visibility).toBe('visible')
    expect(document.activeElement).toBe(item1)

    await wrapper.find('.item-1').trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(item3)

    await wrapper.find('.item-3').trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(item1)

    await wrapper.find('.item-1').trigger('keydown', { key: 'End' })
    expect(document.activeElement).toBe(item3)

    await wrapper.find('.item-3').trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(item1)

    await wrapper.find('.item-1').trigger('keydown', { key: 'Escape' })
    await nextTick()
    await nextTick()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(false)
    expect(document.activeElement).toBe(trigger.element)
  })

  it('受控模式下键盘 ArrowDown 打开后等待可见性更新并聚焦首项', async () => {
    const open = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDropdown, VfkNavDropdownItem },
        setup: () => ({ open }),
        template: `
          <VfkNavDropdown v-model="open" label="导航">
            <VfkNavDropdownItem class="item-1">项 1</VfkNavDropdownItem>
            <VfkNavDropdownItem class="item-2">项 2</VfkNavDropdownItem>
          </VfkNavDropdown>
        `,
      }),
    )

    await wrapper.find('button.vfk-nav-dropdown__trigger').trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    await nextTick()
    await nextTick()

    const surface = wrapper.find('.vfk-nav-dropdown__surface').element as HTMLElement
    const item1 = wrapper.find('.item-1').element as HTMLElement
    expect(open.value).toBe(true)
    expect(surface.style.visibility).toBe('visible')
    expect(document.activeElement).toBe(item1)
  })

  it('纯按钮触发器在悬停刚展开后立即点击保持展开，再次点击或超过窗口后点击收起', async () => {
    vi.useFakeTimers()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDropdown, VfkNavDropdownItem },
        template: `
          <VfkNavDropdown label="操作">
            <VfkNavDropdownItem>项 1</VfkNavDropdownItem>
          </VfkNavDropdown>
        `,
      }),
    )

    const triggerWrap = wrapper.find('.vfk-popover__trigger')
    const button = wrapper.find('button.vfk-nav-dropdown__trigger')

    await triggerWrap.trigger('mouseenter')
    await nextTick()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(true)

    vi.advanceTimersByTime(100)
    await button.trigger('click')
    await nextTick()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(true)

    await button.trigger('click')
    await nextTick()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(false)

    await triggerWrap.trigger('mouseenter')
    await nextTick()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(true)

    vi.advanceTimersByTime(350)
    await button.trigger('click')
    await nextTick()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(false)
  })

  it('自定义 #trigger 放置原生 <button> 时点击正常展开与收起', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDropdown, VfkNavDropdownItem },
        template: `
          <VfkNavDropdown label="操作">
            <template #trigger>
              <button type="button" class="custom-trigger-btn">自定义按钮</button>
            </template>
            <VfkNavDropdownItem>项 1</VfkNavDropdownItem>
          </VfkNavDropdown>
        `,
      }),
    )

    const trigger = wrapper.find('.custom-trigger-btn')
    await trigger.trigger('click')
    await nextTick()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(true)

    await trigger.trigger('click')
    await nextTick()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(false)
  })

  it('matchMedia(hover: none) 回退路径且无 pointerdown 时首次点击拦截展开，再次点击放行并收起', async () => {
    const originalMatchMedia = window.matchMedia
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(hover: none)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    })

    try {
      const triggerClicks: MouseEvent[] = []
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkNavDropdown, VfkNavDropdownItem },
          setup: () => ({ onTriggerClick: (event: MouseEvent) => triggerClicks.push(event) }),
          template: `
            <VfkNavDropdown label="资产" href="/assets" @trigger-click="onTriggerClick">
              <VfkNavDropdownItem href="/assets/stats">统计</VfkNavDropdownItem>
            </VfkNavDropdown>
          `,
        }),
      )

      const link = wrapper.find('a.vfk-nav-dropdown__trigger').element as HTMLAnchorElement
      const firstClick = dispatchClick(link, 1)
      await nextTick()

      expect(firstClick.defaultPrevented).toBe(true)
      expect(triggerClicks).toHaveLength(0)
      expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(true)

      let preventedOnSecondTap = false
      link.addEventListener('click', (event) => {
        preventedOnSecondTap = event.defaultPrevented
        event.preventDefault()
      })
      dispatchClick(link, 1)
      await nextTick()

      expect(preventedOnSecondTap).toBe(false)
      expect(triggerClicks).toHaveLength(1)
      expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(false)
    } finally {
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: originalMatchMedia,
      })
    }
  })

  it('disabled 属性阻止展开，且打开期间转为 disabled 会自动收起', async () => {
    const disabled = ref(false)
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkNavDropdown, VfkNavDropdownItem },
        setup: () => ({ disabled }),
        template: `
          <VfkNavDropdown label="导航" :disabled="disabled">
            <VfkNavDropdownItem>项 1</VfkNavDropdownItem>
          </VfkNavDropdown>
        `,
      }),
    )

    await wrapper.find('.vfk-popover__trigger').trigger('mouseenter')
    await nextTick()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(true)

    disabled.value = true
    await nextTick()
    await nextTick()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(false)

    await wrapper.find('.vfk-popover__trigger').trigger('mouseenter')
    await wrapper.find('button.vfk-nav-dropdown__trigger').trigger('click')
    await wrapper.find('button.vfk-nav-dropdown__trigger').trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(wrapper.find('.vfk-nav-dropdown__surface').exists()).toBe(false)
  })
})
