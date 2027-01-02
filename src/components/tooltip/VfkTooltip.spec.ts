import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkFabGroup } from '../button'
import { VfkTooltip } from './index'

const componentsCss = readFileSync(resolve(process.cwd(), 'src/styles/components.css'), 'utf8')

const mountedWrappers: VueWrapper[] = []
const injectedStyles: HTMLStyleElement[] = []

function injectComponentsStyle(): void {
  const style = document.createElement('style')
  style.textContent = componentsCss
  document.head.appendChild(style)
  injectedStyles.push(style)
}

function mountAttached(component: Parameters<typeof mount>[0]) {
  const wrapper = mount(component, { attachTo: document.body })
  mountedWrappers.push(wrapper)
  return wrapper
}

/** 检查触发元素是否通过 aria-describedby 属性或 ariaDescribedByElements 关联指定提示元素 */
function isDescribedByTooltip(trigger: Element, tooltip: Element): boolean {
  const describedByAttr = trigger.getAttribute('aria-describedby')
  if (tooltip.id && describedByAttr?.split(/\s+/).includes(tooltip.id)) {
    return true
  }
  const describedByElements = (
    trigger as Element & { ariaDescribedByElements?: readonly Element[] | null }
  ).ariaDescribedByElements
  return Array.isArray(describedByElements) && describedByElements.includes(tooltip)
}

afterEach(() => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount()
  }
  while (injectedStyles.length > 0) {
    injectedStyles.pop()?.remove()
  }
})

describe('VfkTooltip', () => {
  it('自动为触发元素注入 id，并与提示元素的 anchor 关联', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkTooltip },
        template: `
          <VfkTooltip text="保存" positioning="below-end" :delay="120">
            <button class="trigger" type="button">保存</button>
          </VfkTooltip>
        `,
      }),
    )

    await nextTick()

    const trigger = wrapper.find('.trigger')
    const triggerId = trigger.attributes('id')
    expect(triggerId).toBeTruthy()

    const tooltip = wrapper.find('fluent-tooltip')
    expect(tooltip.exists()).toBe(true)
    expect(tooltip.attributes('anchor')).toBe(triggerId)
    expect(tooltip.attributes('positioning')).toBe('below-end')
    expect(tooltip.attributes('delay')).toBe('120')
    expect(tooltip.text()).toBe('保存')

    // 官方元素在连接时将提示关联到锚点（aria-describedby 或 ariaDescribedByElements）
    const tooltipId = tooltip.element.id
    expect(tooltipId).toBeTruthy()
    expect(isDescribedByTooltip(trigger.element, tooltip.element)).toBe(true)
  })

  it('传入 anchor 时复用已有 id，不改写触发元素', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkTooltip },
        template: `
          <div>
            <button id="custom-anchor" class="trigger" type="button">删除</button>
            <VfkTooltip anchor="custom-anchor" text="不可恢复">
              <span class="placeholder">无</span>
            </VfkTooltip>
          </div>
        `,
      }),
    )

    await nextTick()

    expect(wrapper.find('.placeholder').attributes('id')).toBeUndefined()
    const tooltip = wrapper.find('fluent-tooltip')
    expect(tooltip.attributes('anchor')).toBe('custom-anchor')
    expect(isDescribedByTooltip(wrapper.find('#custom-anchor').element, tooltip.element)).toBe(true)
  })

  it('content 插槽优先于 text 属性渲染富文本', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkTooltip },
        template: `
          <VfkTooltip text="纯文本">
            <button type="button">触发</button>
            <template #content><strong class="rich">富文本<em>内容</em></strong></template>
          </VfkTooltip>
        `,
      }),
    )

    await nextTick()

    const tooltip = wrapper.find('fluent-tooltip')
    expect(tooltip.find('.rich').exists()).toBe(true)
    expect(tooltip.text()).not.toContain('纯文本')
  })

  it('提示元素被移除时清理锚点上的 aria-describedby', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkTooltip },
        setup() {
          const visible = ref(true)
          return { visible }
        },
        template: `
          <div>
            <button id="keep-anchor" class="trigger" type="button">触发</button>
            <VfkTooltip v-if="visible" anchor="keep-anchor" text="提示" />
          </div>
        `,
      }),
    )

    await nextTick()
    const trigger = wrapper.find('.trigger').element as HTMLElement
    const tooltipEl = wrapper.find('fluent-tooltip').element
    expect(isDescribedByTooltip(trigger, tooltipEl)).toBe(true)

    ;(wrapper.vm as unknown as { visible: boolean }).visible = false
    await nextTick()

    expect(isDescribedByTooltip(trigger, tooltipEl)).toBe(false)
    expect(trigger.getAttribute('aria-describedby')).toBeNull()
  })

  it('可见态按 Escape 调用 hidePopover 并阻止穿透外层弹窗，隐藏态正常放行', async () => {
    const outerSpy = vi.fn()
    document.addEventListener('keydown', outerSpy)

    try {
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkTooltip },
          template: `
            <div>
              <VfkTooltip text="提示信息">
                <button class="trigger" type="button">触发</button>
              </VfkTooltip>
              <button class="other" type="button">其他按钮</button>
            </div>
          `,
        }),
      )
      await nextTick()

      const other = wrapper.find('.other').element as HTMLButtonElement
      other.focus()
      const tooltipEl = wrapper.find('fluent-tooltip').element as HTMLElement & {
        hidePopover?: () => void
      }
      const hidePopover = vi.fn()
      tooltipEl.hidePopover = hidePopover

      // 模拟显示
      tooltipEl.setAttribute('aria-hidden', 'false')
      tooltipEl.dispatchEvent(Object.assign(new Event('beforetoggle'), { newState: 'open' }))
      tooltipEl.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'open' }))

      const firstEsc = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
      other.dispatchEvent(firstEsc)
      expect(hidePopover).toHaveBeenCalledTimes(1)
      expect(tooltipEl.getAttribute('aria-hidden')).toBe('true')
      expect(firstEsc.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(other)
      expect(outerSpy).not.toHaveBeenCalled()

      // 关闭后第二次按 Escape 正常放行
      const secondEsc = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
      other.dispatchEvent(secondEsc)
      expect(secondEsc.defaultPrevented).toBe(false)
      expect(outerSpy).toHaveBeenCalledTimes(1)
    } finally {
      document.removeEventListener('keydown', outerSpy)
    }
  })

  it('不支持 CSS Anchor Positioning 且无 polyfill 时安全降级定位且不注入 style 或陷入微任务死循环', async () => {
    vi.useFakeTimers()
    const origSupports = globalThis.CSS?.supports
    const origWindowPolyfill = (window as Window & { CSS_ANCHOR_POLYFILL?: unknown }).CSS_ANCHOR_POLYFILL
    const originalStyleCount = document.head.querySelectorAll('style').length

    if (!globalThis.CSS) {
      Object.defineProperty(globalThis, 'CSS', {
        configurable: true,
        writable: true,
        value: { supports: () => false },
      })
    } else {
      Object.defineProperty(globalThis.CSS, 'supports', {
        configurable: true,
        writable: true,
        value: () => false,
      })
    }
    delete (window as Window & { CSS_ANCHOR_POLYFILL?: unknown }).CSS_ANCHOR_POLYFILL

    const addListenerSpy = vi.spyOn(window, 'addEventListener')
    const removeListenerSpy = vi.spyOn(window, 'removeEventListener')
    try {
      const positioning = ref<'above' | 'below-end' | 'before-top' | 'after-bottom'>('above')
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkTooltip },
          setup: () => ({ positioning }),
          template: `
            <VfkTooltip text="降级提示" :positioning="positioning" :delay="100">
              <button class="fb-trigger" type="button">触发</button>
            </VfkTooltip>
          `,
        }),
      )
      await nextTick()

      const trigger = wrapper.find('.fb-trigger').element as HTMLButtonElement
      trigger.getBoundingClientRect = () =>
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
        }) as DOMRect

      const tooltipEl = wrapper.find('fluent-tooltip').element as HTMLElement & {
        anchorPositioningReady?: boolean
        showPopover?: () => void
        hidePopover?: () => void
      }
      Object.defineProperty(tooltipEl, 'offsetWidth', { configurable: true, get: () => 100 })
      Object.defineProperty(tooltipEl, 'offsetHeight', { configurable: true, get: () => 30 })
      tooltipEl.getBoundingClientRect = () =>
        ({
          left: 0,
          top: 0,
          width: 100,
          height: 30,
          right: 100,
          bottom: 30,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        }) as DOMRect
      let popoverOpen = false
      const origMatches = tooltipEl.matches.bind(tooltipEl)
      const showPopover = vi.fn(() => {
        popoverOpen = true
      })
      const hidePopover = vi.fn(() => {
        popoverOpen = false
      })
      tooltipEl.showPopover = showPopover
      tooltipEl.hidePopover = hidePopover
      tooltipEl.matches = (selector: string) => {
        if (selector === ':popover-open') {
          return popoverOpen
        }
        return origMatches(selector)
      }

      // 悬停不应触发无限微任务循环，等待延迟后正确显示并设置 fixed 坐标
      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      await Promise.resolve()
      await Promise.resolve()
      expect(tooltipEl.anchorPositioningReady).toBe(true)
      expect(document.head.querySelectorAll('style').length).toBe(originalStyleCount)

      vi.advanceTimersByTime(100)
      await nextTick()
      expect(showPopover).toHaveBeenCalledTimes(1)
      expect(tooltipEl.style.position).toBe('fixed')
      expect(tooltipEl.style.top).toBe('166px')
      expect(tooltipEl.style.left).toBe('190px')
      expect(addListenerSpy.mock.calls.some(([name]) => name === 'scroll')).toBe(true)
      expect(addListenerSpy.mock.calls.some(([name]) => name === 'resize')).toBe(true)

      // 切换方位实时重算坐标（覆盖 below-end / before-top / after-bottom）
      positioning.value = 'below-end'
      await nextTick()
      expect(tooltipEl.style.top).toBe('236px')
      expect(tooltipEl.style.left).toBe('180px')

      positioning.value = 'before-top'
      await nextTick()
      expect(tooltipEl.style.top).toBe('200px')
      expect(tooltipEl.style.left).toBe('96px')

      positioning.value = 'after-bottom'
      await nextTick()
      expect(tooltipEl.style.top).toBe('202px')
      expect(tooltipEl.style.left).toBe('284px')

      // blur 关闭后移除监听
      trigger.dispatchEvent(new FocusEvent('blur', { bubbles: true }))
      expect(hidePopover).toHaveBeenCalledTimes(1)
      expect(removeListenerSpy.mock.calls.some(([name]) => name === 'scroll')).toBe(true)
      expect(removeListenerSpy.mock.calls.some(([name]) => name === 'resize')).toBe(true)

      // focus 立即显示（delay=0）
      showPopover.mockClear()
      trigger.dispatchEvent(new FocusEvent('focus', { bubbles: true }))
      expect(showPopover).toHaveBeenCalledTimes(1)

      wrapper.unmount()
      expect(vi.getTimerCount()).toBe(0)
    } finally {
      vi.useRealTimers()
      addListenerSpy.mockRestore()
      removeListenerSpy.mockRestore()
      if (origSupports !== undefined) {
        Object.defineProperty(globalThis.CSS, 'supports', {
          configurable: true,
          writable: true,
          value: origSupports,
        })
      }
      if (origWindowPolyfill !== undefined) {
        (window as Window & { CSS_ANCHOR_POLYFILL?: unknown }).CSS_ANCHOR_POLYFILL = origWindowPolyfill
      }
    }
  })

  it('快速移入移出取消待执行定时器，Escape 关闭后不再重复调用 hidePopover，且卸载清理定时器', async () => {
    vi.useFakeTimers()
    try {
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkTooltip },
          template: `
            <VfkTooltip text="提示" :delay="200">
              <button class="tm-trigger" type="button">触发</button>
            </VfkTooltip>
          `,
        }),
      )
      await nextTick()

      const trigger = wrapper.find('.tm-trigger').element as HTMLButtonElement
      const tooltipEl = wrapper.find('fluent-tooltip').element as HTMLElement & {
        showPopover?: () => void
        hidePopover?: () => void
      }
      let popoverOpen = false
      const origMatches = tooltipEl.matches.bind(tooltipEl)
      const showPopover = vi.fn(() => {
        popoverOpen = true
      })
      const hidePopover = vi.fn(() => {
        popoverOpen = false
      })
      tooltipEl.showPopover = showPopover
      tooltipEl.hidePopover = hidePopover
      tooltipEl.matches = (selector: string) => {
        if (selector === ':popover-open') {
          return popoverOpen
        }
        return origMatches(selector)
      }

      // 1. 未满延迟移出，取消显示定时器且不调用 hidePopover
      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      vi.advanceTimersByTime(100)
      trigger.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }))
      vi.advanceTimersByTime(300)
      expect(showPopover).not.toHaveBeenCalled()
      expect(hidePopover).not.toHaveBeenCalled()

      // 2. 显示后移出再快速移入，取消隐藏定时器并保持显示
      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      vi.advanceTimersByTime(200)
      expect(showPopover).toHaveBeenCalledTimes(1)

      trigger.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }))
      vi.advanceTimersByTime(100)
      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      vi.advanceTimersByTime(300)
      expect(hidePopover).not.toHaveBeenCalled()

      // 3. Escape 关闭后再触发 mouseleave 不重复调用 hidePopover
      const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      trigger.dispatchEvent(esc)
      expect(hidePopover).toHaveBeenCalledTimes(1)
      expect(esc.defaultPrevented).toBe(true)

      trigger.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }))
      vi.advanceTimersByTime(300)
      expect(hidePopover).toHaveBeenCalledTimes(1)

      // 4. 卸载清理未执行的定时器
      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      expect(vi.getTimerCount()).toBe(1)
      wrapper.unmount()
      expect(vi.getTimerCount()).toBe(0)
    } finally {
      vi.useRealTimers()
    }
  })

  it('暴露 default 与 content 插槽类型声明', () => {
    type TooltipSlots = InstanceType<typeof VfkTooltip>['$slots']
    const checkSlots = (slots: TooltipSlots) => {
      const hasDefault: boolean = typeof slots.default === 'function' || slots.default === undefined
      const hasContent: boolean = typeof slots.content === 'function' || slots.content === undefined
      return hasDefault && hasContent
    }
    expect(checkSlots({})).toBe(true)
  })

  it('样式层将 fluent-tooltip 设为 position: fixed，且在 VfkFabGroup 与普通文档流内均生效', async () => {
    expect(componentsCss).toMatch(/fluent-tooltip\s*\{\s*position:\s*fixed;\s*\}/)

    injectComponentsStyle()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkFabGroup, VfkTooltip },
        template: `
          <div>
            <VfkFabGroup position="bottom-end" direction="column">
              <VfkTooltip text="回到顶部" positioning="before">
                <button class="fab-trigger" type="button">↑</button>
              </VfkTooltip>
            </VfkFabGroup>
            <VfkTooltip text="普通提示" positioning="above">
              <button class="flow-trigger" type="button">详情</button>
            </VfkTooltip>
          </div>
        `,
      }),
    )

    await nextTick()

    const tooltips = wrapper.findAll('fluent-tooltip')
    expect(tooltips).toHaveLength(2)

    const fabTooltip = tooltips[0]
    const fabTrigger = wrapper.find('.fab-trigger')
    const fabTriggerId = fabTrigger.attributes('id')
    expect(fabTriggerId).toBeTruthy()
    expect(fabTooltip.attributes('anchor')).toBe(fabTriggerId)
    expect(fabTooltip.attributes('positioning')).toBe('before')
    expect(fabTrigger.attributes('aria-describedby')).toContain(fabTooltip.element.id)
    expect(getComputedStyle(fabTooltip.element).position).toBe('fixed')

    const flowTooltip = tooltips[1]
    const flowTrigger = wrapper.find('.flow-trigger')
    const flowTriggerId = flowTrigger.attributes('id')
    expect(flowTriggerId).toBeTruthy()
    expect(flowTooltip.attributes('anchor')).toBe(flowTriggerId)
    expect(flowTrigger.attributes('aria-describedby')).toContain(flowTooltip.element.id)
    expect(getComputedStyle(flowTooltip.element).position).toBe('fixed')
  })
})
