import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { VfkDatePicker } from './index'

const mountedWrappers: VueWrapper[] = []

function mountAttached(component: Parameters<typeof mount>[0]) {
  const wrapper = mount(component, { attachTo: document.body })
  mountedWrappers.push(wrapper)
  return wrapper
}

/** 等待浮层渲染与定位两个微任务 */
async function settle() {
  await nextTick()
  await nextTick()
}

function getInputEl(wrapper: VueWrapper): HTMLElement & { value: string } {
  return wrapper.find('fluent-text-input').element as HTMLElement & { value: string }
}

function getDayButton(wrapper: VueWrapper, dateStr: string): HTMLButtonElement | null {
  return (wrapper.element as Element).querySelector<HTMLButtonElement>(`button[data-date="${dateStr}"]`)
}

function getWeekdayHeaders(wrapper: VueWrapper): string[] {
  return wrapper.findAll('.vfk-date-picker__weekday').map((node) => node.text())
}

async function typeIntoInput(wrapper: VueWrapper, value: string) {
  const input = getInputEl(wrapper)
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await nextTick()
}

afterEach(() => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount()
  }
  vi.useRealTimers()
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

describe('VfkDatePicker', () => {
  it('默认关闭浮层，点击日历按钮展开并渲染稳定 6x7 日期网格', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 4, 15, 10, 0, 0))

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDatePicker },
        setup() {
          const date = ref('2026-05-15')
          return { date }
        },
        template: '<VfkDatePicker v-model="date" />',
      }),
    )

    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    expect(getInputEl(wrapper).value).toBe('2026-05-15')

    const triggerBtn = wrapper.find('.vfk-date-picker__trigger-btn')
    expect(triggerBtn.attributes('aria-label')).toBe('打开日历')
    expect(triggerBtn.attributes('aria-expanded')).toBe('false')

    await triggerBtn.trigger('click')
    await settle()

    const surface = wrapper.find('.vfk-popover__surface')
    expect(surface.exists()).toBe(true)
    expect(surface.attributes('role')).toBe('dialog')
    expect(triggerBtn.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('.vfk-date-picker__month-title').text()).toBe('2026 年 5 月')
    expect(wrapper.findAll('[role="gridcell"]')).toHaveLength(42)
    expect(getWeekdayHeaders(wrapper)).toEqual(['一', '二', '三', '四', '五', '六', '日'])

    const selected = getDayButton(wrapper, '2026-05-15')
    expect(selected?.getAttribute('aria-selected')).toBe('true')
    expect(selected?.getAttribute('aria-current')).toBe('date')
    expect(selected?.classList.contains('vfk-date-picker__day--selected')).toBe(true)
    expect(selected?.classList.contains('vfk-date-picker__day--today')).toBe(true)
  })

  it('选中日期同步 v-model 与 change，并回填输入框后关闭浮层', async () => {
    const onChange = vi.fn()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDatePicker },
        setup() {
          const date = ref('2026-05-10')
          return { date, onChange }
        },
        template: '<VfkDatePicker v-model="date" @change="onChange" />',
      }),
    )

    const inputEl = getInputEl(wrapper)
    const focusSpy = vi.spyOn(inputEl, 'focus')

    await wrapper.find('.vfk-date-picker__trigger-btn').trigger('click')
    await settle()

    const target = getDayButton(wrapper, '2026-05-22')
    expect(target).not.toBeNull()
    target?.click()
    await settle()

    expect((wrapper.vm as unknown as { date: string }).date).toBe('2026-05-22')
    expect(inputEl.value).toBe('2026-05-22')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0]?.[0]).toBe('2026-05-22')
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    expect(focusSpy).toHaveBeenCalled()
  })

  it('支持手动输入合法日期、清空、忽略 IME Enter 并回退非法日期与闰年错误', async () => {
    const onChange = vi.fn()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDatePicker },
        setup() {
          const date = ref('2026-03-10')
          return { date, onChange }
        },
        template: '<VfkDatePicker v-model="date" @change="onChange" />',
      }),
    )
    const vm = wrapper.vm as unknown as { date: string }

    // 合法闰年日期 2024-02-29：按 Enter 提交
    await typeIntoInput(wrapper, '2024-02-29')
    await wrapper.find('fluent-text-input').trigger('keydown', { key: 'Enter', isComposing: true })
    await nextTick()
    expect(vm.date).toBe('2026-03-10')

    await wrapper.find('fluent-text-input').trigger('keydown', { key: 'Enter', isComposing: false })
    await nextTick()
    expect(vm.date).toBe('2024-02-29')
    expect(getInputEl(wrapper).value).toBe('2024-02-29')
    expect(onChange).toHaveBeenCalledTimes(1)

    // 非闰年 2026-02-29 失焦回退
    await typeIntoInput(wrapper, '2026-02-29')
    await wrapper.find('fluent-text-input').trigger('blur')
    await nextTick()
    expect(vm.date).toBe('2024-02-29')
    expect(getInputEl(wrapper).value).toBe('2024-02-29')

    // 非法日期 2026-02-30 与 2026-13-01 回退
    await typeIntoInput(wrapper, '2026-02-30')
    await wrapper.find('fluent-text-input').trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(vm.date).toBe('2024-02-29')
    expect(getInputEl(wrapper).value).toBe('2024-02-29')

    await typeIntoInput(wrapper, '2026-13-01')
    await wrapper.find('fluent-text-input').trigger('blur')
    await nextTick()
    expect(vm.date).toBe('2024-02-29')
    expect(getInputEl(wrapper).value).toBe('2024-02-29')

    // 空字符串清空
    await typeIntoInput(wrapper, '   ')
    await wrapper.find('fluent-text-input').trigger('blur')
    await nextTick()
    expect(vm.date).toBe('')
    expect(getInputEl(wrapper).value).toBe('')
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onChange.mock.calls[1]?.[0]).toBe('')
  })

  it('min 与 max 拦截越界点击、手动输入并禁用超出范围的今天按钮', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 4, 25, 12, 0, 0))

    const onChange = vi.fn()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDatePicker },
        setup() {
          const date = ref('2026-05-12')
          return { date, onChange }
        },
        template: `
          <VfkDatePicker
            v-model="date"
            min="2026-05-10"
            max="2026-05-20"
            @change="onChange"
          />
        `,
      }),
    )
    const vm = wrapper.vm as unknown as { date: string }

    // 手动输入超出范围的日期应回退
    await typeIntoInput(wrapper, '2026-05-21')
    await wrapper.find('fluent-text-input').trigger('blur')
    await nextTick()
    expect(vm.date).toBe('2026-05-12')
    expect(getInputEl(wrapper).value).toBe('2026-05-12')

    await wrapper.find('.vfk-date-picker__trigger-btn').trigger('click')
    await settle()

    const beforeMin = getDayButton(wrapper, '2026-05-09')
    const atMin = getDayButton(wrapper, '2026-05-10')
    const afterMax = getDayButton(wrapper, '2026-05-21')
    expect(beforeMin?.getAttribute('aria-disabled')).toBe('true')
    expect(atMin?.getAttribute('aria-disabled')).toBeNull()
    expect(afterMax?.getAttribute('aria-disabled')).toBe('true')

    beforeMin?.click()
    afterMax?.click()
    await settle()
    expect(vm.date).toBe('2026-05-12')
    expect(onChange).not.toHaveBeenCalled()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)

    const todayBtn = wrapper.find('.vfk-date-picker__today-btn')
    expect(todayBtn.attributes('disabled')).toBeDefined()

    // 边界值 min 可选中
    atMin?.click()
    await settle()
    expect(vm.date).toBe('2026-05-10')
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('翻月与翻年支持跨年边界且保持按钮与 42 个日期格 DOM 节点稳定', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDatePicker },
        setup() {
          const date = ref('2026-12-15')
          return { date }
        },
        template: '<VfkDatePicker v-model="date" />',
      }),
    )

    await wrapper.find('.vfk-date-picker__trigger-btn').trigger('click')
    await settle()

    const prevYearBtn = wrapper.find('button[aria-label="上一年"]').element
    const prevMonthBtn = wrapper.find('button[aria-label="上个月"]').element
    const nextMonthBtn = wrapper.find('button[aria-label="下个月"]').element
    const nextYearBtn = wrapper.find('button[aria-label="下一年"]').element
    const initialCells = wrapper.findAll('[role="gridcell"]').map((node) => node.element)

    expect(wrapper.find('.vfk-date-picker__month-title').text()).toBe('2026 年 12 月')

    // 2026-12 -> 2027-01
    await wrapper.find('button[aria-label="下个月"]').trigger('click')
    await nextTick()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)
    expect(wrapper.find('.vfk-date-picker__month-title').text()).toBe('2027 年 1 月')

    // 2027-01 -> 2026-12
    await wrapper.find('button[aria-label="上个月"]').trigger('click')
    await nextTick()
    expect(wrapper.find('.vfk-date-picker__month-title').text()).toBe('2026 年 12 月')

    // 2026-12 -> 2025-12 -> 2026-12
    await wrapper.find('button[aria-label="上一年"]').trigger('click')
    await nextTick()
    expect(wrapper.find('.vfk-date-picker__month-title').text()).toBe('2025 年 12 月')

    await wrapper.find('button[aria-label="下一年"]').trigger('click')
    await nextTick()
    expect(wrapper.find('.vfk-date-picker__month-title').text()).toBe('2026 年 12 月')

    // 校验节点引用未销毁重建
    expect(wrapper.find('button[aria-label="上一年"]').element).toBe(prevYearBtn)
    expect(wrapper.find('button[aria-label="上个月"]').element).toBe(prevMonthBtn)
    expect(wrapper.find('button[aria-label="下个月"]').element).toBe(nextMonthBtn)
    expect(wrapper.find('button[aria-label="下一年"]').element).toBe(nextYearBtn)
    const afterCells = wrapper.findAll('[role="gridcell"]').map((node) => node.element)
    expect(afterCells).toEqual(initialCells)
  })

  it('点击「今天」按钮选中本地当天日期', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 7, 8, 9, 30, 0))

    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDatePicker },
        setup() {
          const date = ref('2025-01-01')
          return { date }
        },
        template: '<VfkDatePicker v-model="date" />',
      }),
    )

    await wrapper.find('.vfk-date-picker__trigger-btn').trigger('click')
    await settle()

    const todayBtn = wrapper.find('.vfk-date-picker__today-btn')
    expect(todayBtn.attributes('disabled')).toBeUndefined()
    await todayBtn.trigger('click')
    await settle()

    expect((wrapper.vm as unknown as { date: string }).date).toBe('2026-08-08')
    expect(getInputEl(wrapper).value).toBe('2026-08-08')
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
  })

  it('clearable 开启且有值时显示清除按钮，点击后清空并归还焦点', async () => {
    const onChange = vi.fn()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDatePicker },
        setup() {
          const date = ref('2026-05-10')
          return { date, onChange }
        },
        template: '<VfkDatePicker v-model="date" clearable @change="onChange" />',
      }),
    )

    const inputEl = getInputEl(wrapper)
    const focusSpy = vi.spyOn(inputEl, 'focus')

    const clearBtn = wrapper.find('.vfk-date-picker__clear')
    expect(clearBtn.exists()).toBe(true)
    expect(clearBtn.attributes('aria-label')).toBe('清除日期')

    await clearBtn.trigger('click')
    await settle()

    expect((wrapper.vm as unknown as { date: string }).date).toBe('')
    expect(inputEl.value).toBe('')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0]?.[0]).toBe('')
    expect(wrapper.find('.vfk-date-picker__clear').exists()).toBe(false)
    expect(focusSpy).toHaveBeenCalled()
  })

  it('支持 firstDayOfWeek=0 与自定义无障碍文案和 formatMonthTitle', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDatePicker },
        setup() {
          const date = ref('2026-02-01')
          const formatMonthTitle = (year: number, month: number) => `${year}/${String(month).padStart(2, '0')}`
          return { date, formatMonthTitle }
        },
        template: `
          <VfkDatePicker
            v-model="date"
            clearable
            :first-day-of-week="0"
            open-calendar-label="Open calendar"
            clear-label="Clear date"
            today-label="Today"
            prev-month-label="Prev month"
            next-month-label="Next month"
            prev-year-label="Prev year"
            next-year-label="Next year"
            :weekday-labels="['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']"
            :format-month-title="formatMonthTitle"
          />
        `,
      }),
    )

    expect(wrapper.find('.vfk-date-picker__clear').attributes('aria-label')).toBe('Clear date')
    const triggerBtn = wrapper.find('.vfk-date-picker__trigger-btn')
    expect(triggerBtn.attributes('aria-label')).toBe('Open calendar')

    await triggerBtn.trigger('click')
    await settle()

    expect(wrapper.find('.vfk-date-picker__month-title').text()).toBe('2026/02')
    expect(getWeekdayHeaders(wrapper)).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
    // 2026-02-01 是周日，首列应直接是 2026-02-01
    expect(wrapper.find('[role="gridcell"]').attributes('data-date')).toBe('2026-02-01')
    expect(wrapper.find('.vfk-date-picker__today-btn').text()).toBe('Today')
    expect(wrapper.find('button[aria-label="Prev month"]').exists()).toBe(true)
    expect(wrapper.find('button[aria-label="Next month"]').exists()).toBe(true)
    expect(wrapper.find('button[aria-label="Prev year"]').exists()).toBe(true)
    expect(wrapper.find('button[aria-label="Next year"]').exists()).toBe(true)
  })

  it('键盘导航覆盖方向键、Home/End、PageUp/PageDown、Shift 翻年、Enter/Space 与 Escape 阻止冒泡', async () => {
    const outerKeydown = vi.fn()
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDatePicker },
        setup() {
          const date = ref('2026-03-31')
          return { date, outerKeydown }
        },
        template: `
          <div @keydown="outerKeydown">
            <VfkDatePicker v-model="date" :first-day-of-week="1" />
          </div>
        `,
      }),
    )

    // 输入框 ArrowDown 打开并聚焦当前活动日期格
    await wrapper.find('fluent-text-input').trigger('keydown', { key: 'ArrowDown' })
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-03-31')

    const grid = wrapper.find('[role="grid"]')

    // ArrowRight 跨月 2026-03-31 -> 2026-04-01
    await grid.trigger('keydown', { key: 'ArrowRight' })
    await nextTick()
    expect(wrapper.find('.vfk-date-picker__month-title').text()).toBe('2026 年 4 月')
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-04-01')

    // ArrowLeft 跨月回 2026-03-31
    await grid.trigger('keydown', { key: 'ArrowLeft' })
    await nextTick()
    expect(wrapper.find('.vfk-date-picker__month-title').text()).toBe('2026 年 3 月')
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-03-31')

    // ArrowUp (-7) -> 2026-03-24，ArrowDown (+7) -> 2026-03-31
    await grid.trigger('keydown', { key: 'ArrowUp' })
    await nextTick()
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-03-24')

    await grid.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-03-31')

    // Home/End（周一为首列，2026-03-31 为周二 -> 周一 2026-03-30，周日 2026-04-05）
    await grid.trigger('keydown', { key: 'Home' })
    await nextTick()
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-03-30')

    await grid.trigger('keydown', { key: 'End' })
    await nextTick()
    expect(wrapper.find('.vfk-date-picker__month-title').text()).toBe('2026 年 4 月')
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-04-05')

    // PageUp / PageDown / Shift+PageUp / Shift+PageDown
    await grid.trigger('keydown', { key: 'PageUp' })
    await nextTick()
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-03-05')

    await grid.trigger('keydown', { key: 'PageDown' })
    await nextTick()
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-04-05')

    await grid.trigger('keydown', { key: 'PageUp', shiftKey: true })
    await nextTick()
    expect(document.activeElement?.getAttribute('data-date')).toBe('2025-04-05')

    await grid.trigger('keydown', { key: 'PageDown', shiftKey: true })
    await nextTick()
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-04-05')

    // 面板内 Escape 关闭并阻止冒泡，同时归还焦点至输入框
    const inputFocusSpy = vi.spyOn(getInputEl(wrapper), 'focus')
    outerKeydown.mockClear()
    await wrapper.find('.vfk-date-picker__panel').trigger('keydown', { key: 'Escape' })
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    expect(inputFocusSpy).toHaveBeenCalled()
    expect(outerKeydown).not.toHaveBeenCalled()

    // Alt+ArrowDown 打开，Space 选中并关闭
    await wrapper.find('fluent-text-input').trigger('keydown', { key: 'ArrowDown', altKey: true })
    await settle()
    await wrapper.find('[role="grid"]').trigger('keydown', { key: 'ArrowRight' })
    await nextTick()
    await wrapper.find('[role="grid"]').trigger('keydown', { key: ' ' })
    await settle()
    expect((wrapper.vm as unknown as { date: string }).date).toBe('2026-04-01')
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)

    // 输入框 Escape 在面板打开时关闭并阻止冒泡
    await wrapper.find('.vfk-date-picker__trigger-btn').trigger('click')
    await settle()
    outerKeydown.mockClear()
    await wrapper.find('fluent-text-input').trigger('keydown', { key: 'Escape' })
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    expect(outerKeydown).not.toHaveBeenCalled()
  })

  it('禁用与只读状态阻止展开与清除，并在打开时切换自动关闭面板', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDatePicker },
        setup() {
          const date = ref('2026-05-10')
          const disabled = ref(false)
          const readonly = ref(false)
          return { date, disabled, readonly }
        },
        template: '<VfkDatePicker v-model="date" clearable :disabled="disabled" :readonly="readonly" />',
      }),
    )
    const vm = wrapper.vm as unknown as { date: string; disabled: boolean; readonly: boolean }

    vm.readonly = true
    await nextTick()
    expect(wrapper.find('.vfk-date-picker__clear').exists()).toBe(false)
    expect(wrapper.find('.vfk-date-picker__trigger-btn').attributes('disabled')).toBeDefined()
    await wrapper.find('.vfk-date-picker__trigger-btn').trigger('click')
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)

    vm.readonly = false
    await nextTick()
    await wrapper.find('.vfk-date-picker__trigger-btn').trigger('click')
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)

    vm.disabled = true
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    expect(wrapper.find('.vfk-date-picker__clear').exists()).toBe(false)
  })

  it('暴露 open、close、clear、focus、blur 方法且支持点击外部关闭', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDatePicker },
        setup() {
          const date = ref('2026-05-10')
          return { date }
        },
        template: '<VfkDatePicker v-model="date" clearable />',
      }),
    )
    const picker = wrapper.findComponent(VfkDatePicker)
    const exposed = picker.vm as unknown as {
      el: HTMLElement | null
      inputRef: unknown
      open: () => void
      close: () => void
      clear: () => void
      focus: () => void
      blur: () => void
    }

    expect(exposed.el).toBe(getInputEl(wrapper))
    expect(exposed.inputRef).not.toBeNull()

    exposed.open()
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(true)
    expect(picker.emitted('open-change')?.at(-1)).toEqual([true])

    document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)
    expect(picker.emitted('open-change')?.at(-1)).toEqual([false])

    exposed.open()
    await settle()
    exposed.close()
    await settle()
    expect(wrapper.find('.vfk-popover__surface').exists()).toBe(false)

    const inputEl = getInputEl(wrapper)
    const focusSpy = vi.spyOn(inputEl, 'focus')
    const blurSpy = vi.spyOn(inputEl, 'blur')
    exposed.focus()
    expect(focusSpy).toHaveBeenCalledTimes(1)
    exposed.blur()
    expect(blurSpy).toHaveBeenCalledTimes(1)

    exposed.clear()
    await settle()
    expect((wrapper.vm as unknown as { date: string }).date).toBe('')
  })

  it('min 大于 max 时禁用所有日期格与今天按钮', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDatePicker },
        setup() {
          const date = ref('2026-05-15')
          return { date }
        },
        template: '<VfkDatePicker v-model="date" min="2026-05-20" max="2026-05-10" />',
      }),
    )

    await wrapper.find('.vfk-date-picker__trigger-btn').trigger('click')
    await settle()

    const cells = wrapper.findAll('[role="gridcell"]')
    expect(cells.every((cell) => cell.attributes('aria-disabled') === 'true')).toBe(true)
    expect(wrapper.find('.vfk-date-picker__today-btn').attributes('disabled')).toBeDefined()
  })

  it('外部焦点点击日历图标展开后按 Escape 关闭面板、回焦输入框并阻止穿透外层弹窗', async () => {
    const outerSpy = vi.fn()
    document.addEventListener('keydown', outerSpy)

    try {
      const wrapper = mountAttached(
        defineComponent({
          components: { VfkDatePicker },
          setup() {
            const date = ref('')
            return { date }
          },
          template: `
            <div>
              <button class="outside" type="button">外部焦点</button>
              <VfkDatePicker v-model="date" />
            </div>
          `,
        }),
      )

      const outside = wrapper.find('.outside').element as HTMLButtonElement
      outside.focus()
      expect(document.activeElement).toBe(outside)

      await wrapper.find('.vfk-date-picker__trigger-btn').trigger('click')
      await settle()
      expect(wrapper.find('.vfk-date-picker__panel').exists()).toBe(true)

      const inputEl = wrapper.find('fluent-text-input').element as HTMLElement
      const inputFocusSpy = vi.spyOn(inputEl, 'focus')

      const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      outside.dispatchEvent(esc)
      await settle()

      expect(wrapper.find('.vfk-date-picker__panel').exists()).toBe(false)
      expect(esc.defaultPrevented).toBe(true)
      expect(outerSpy).not.toHaveBeenCalled()
      expect(inputFocusSpy).toHaveBeenCalled()

      // 面板关闭态焦点在输入框内按 Escape 正常放行
      const closedEsc = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
      wrapper.find('fluent-text-input').element.dispatchEvent(closedEsc)
      await settle()
      expect(closedEsc.defaultPrevented).toBe(false)
      expect(outerSpy).toHaveBeenCalledTimes(1)
    } finally {
      document.removeEventListener('keydown', outerSpy)
    }
  })

  it('透传 invalid prop 为底层输入框 aria-invalid 属性', async () => {
    const wrapper = mountAttached(
      defineComponent({
        components: { VfkDatePicker },
        setup() {
          const invalid = ref(true)
          return { invalid }
        },
        template: '<VfkDatePicker :invalid="invalid" />',
      }),
    )

    expect(wrapper.find('fluent-text-input').attributes('aria-invalid')).toBe('true')

    ;(wrapper.vm as unknown as { invalid: boolean }).invalid = false
    await nextTick()
    expect(wrapper.find('fluent-text-input').attributes('aria-invalid')).toBeUndefined()
  })
})
