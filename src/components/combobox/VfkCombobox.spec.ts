import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { VfkCombobox, VfkOption } from './index'

enableAutoUnmount(afterEach)

type OptionEl = HTMLElement & {
  selected: boolean
  disabled: boolean
  text: string
  value: string
  freeform?: boolean
}

type DropdownEl = HTMLElement & {
  value: string | null
  open?: boolean
  control?: HTMLInputElement | null
  listbox?: HTMLElement
  enabledOptions?: OptionEl[]
  selectOption?: (index?: number, shouldEmit?: boolean) => void
}

function mockOptionProps(option: HTMLElement, text: string) {
  Object.defineProperty(option, 'text', { configurable: true, get: () => text })
}

function replaceControlInput(dropdown: HTMLElement) {
  dropdown.querySelectorAll('input[slot="control"]').forEach((node) => node.remove())
  const input = document.createElement('input')
  input.setAttribute('slot', 'control')
  dropdown.appendChild(input)
  Object.defineProperty(dropdown, 'control', {
    configurable: true,
    writable: true,
    value: input,
  })
  return input
}

describe('VfkCombobox', () => {
  it('以 combobox 类型渲染 fluent-dropdown 并映射属性', () => {
    expect(customElements.get('fluent-dropdown')).toBeDefined()

    const wrapper = mount(VfkCombobox, {
      props: {
        appearance: 'filled-lighter',
        size: 'small',
        placeholder: '输入框架名称',
        required: true,
        name: 'framework',
      },
      slots: {
        default: () => [h(VfkOption, { value: 'vue' }, () => 'Vue')],
        indicator: () => h('span', { class: 'custom-arrow' }, 'v'),
      },
    })

    const dropdown = wrapper.find('fluent-dropdown')
    expect(dropdown.classes()).toContain('vfk-combobox')
    expect(dropdown.attributes('initial-display')).toBe('')
    expect(dropdown.attributes('type')).toBe('combobox')
    expect(dropdown.attributes('appearance')).toBe('filled-lighter')
    expect(dropdown.attributes('size')).toBe('small')
    expect(dropdown.attributes('placeholder')).toBe('输入框架名称')
    expect(dropdown.attributes('required')).toBe('')
    expect(dropdown.attributes('name')).toBe('framework')
    expect(dropdown.find('fluent-listbox fluent-option').exists()).toBe(true)
    expect(dropdown.find('[slot="indicator"] .custom-arrow').exists()).toBe(true)
    expect(dropdown.find('fluent-option[freeform]').exists()).toBe(false)
  })

  it('默认 outline 不输出 appearance，并通过 VfkOption 同步选中状态', async () => {
    const Host = defineComponent({
      components: { VfkCombobox, VfkOption },
      setup() {
        const value = ref('react')
        return { value }
      },
      template: `
        <VfkCombobox v-model="value">
          <VfkOption value="vue">Vue</VfkOption>
          <VfkOption value="react">React</VfkOption>
        </VfkCombobox>
      `,
    })

    const wrapper = mount(Host)
    await nextTick()

    expect(wrapper.find('fluent-dropdown').attributes('appearance')).toBeUndefined()
    const options = wrapper.findAll('fluent-option')
    expect((options[0].element as OptionEl).selected).toBe(false)
    expect((options[1].element as OptionEl).selected).toBe(true)

    wrapper.vm.value = 'vue'
    await nextTick()
    expect((options[0].element as OptionEl).selected).toBe(true)
    expect((options[1].element as OptionEl).selected).toBe(false)
  })

  it('freeform 时在列表首位渲染自定义选项与提示插槽', () => {
    const wrapper = mount(VfkCombobox, {
      props: { freeform: true },
      slots: {
        default: () => [h(VfkOption, { value: 'vue' }, () => 'Vue')],
        freeform: () => '使用：',
      },
    })

    const first = wrapper.find('fluent-listbox').element.firstElementChild as HTMLElement
    expect(first.tagName.toLowerCase()).toBe('fluent-option')
    expect(first.hasAttribute('freeform')).toBe(true)
    expect(first.textContent).toContain('使用：')
    expect(first.querySelector('output')).not.toBeNull()
  })

  it('输入时按前缀过滤选项并派发 input，收起后恢复全部选项', async () => {
    const wrapper = mount(VfkCombobox, {
      slots: {
        default: () => [
          h(VfkOption, { value: 'vue' }, () => 'Vue'),
          h(VfkOption, { value: 'vite' }, () => 'Vite'),
          h(VfkOption, { value: 'react' }, () => 'React'),
          h(VfkOption, { value: 'svelte', disabled: true }, () => 'Svelte'),
        ],
      },
    })

    const dropdown = wrapper.find('fluent-dropdown').element
    const options = wrapper.findAll('fluent-option').map((o) => o.element as OptionEl)
    options.forEach((option) => mockOptionProps(option, option.textContent?.trim() ?? ''))

    const input = document.createElement('input')
    input.setAttribute('slot', 'control')
    dropdown.querySelectorAll('input[slot="control"]').forEach((node) => node.remove())
    dropdown.appendChild(input)

    input.value = 'v'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()

    expect(wrapper.emitted('input')?.[0]?.[0]).toBe('v')
    expect(options.map((o) => o.hidden)).toEqual([false, false, true, true])
    expect(options[2].disabled).toBe(true)

    const listbox = wrapper.find('fluent-listbox').element
    const toggle = new Event('toggle') as Event & { newState: string }
    Object.defineProperty(toggle, 'newState', { value: 'closed' })
    listbox.dispatchEvent(toggle)

    expect(options.map((o) => o.hidden)).toEqual([false, false, false, false])
    expect(options[2].disabled).toBe(false)
    expect(options[3].disabled).toBe(true)
  })

  it('filter 为 false 时不隐藏选项', async () => {
    const wrapper = mount(VfkCombobox, {
      props: { filter: false },
      slots: {
        default: () => [
          h(VfkOption, { value: 'vue' }, () => 'Vue'),
          h(VfkOption, { value: 'react' }, () => 'React'),
        ],
      },
    })

    const dropdown = wrapper.find('fluent-dropdown').element
    const options = wrapper.findAll('fluent-option').map((o) => o.element as OptionEl)
    options.forEach((option) => mockOptionProps(option, option.textContent?.trim() ?? ''))
    const input = document.createElement('input')
    input.setAttribute('slot', 'control')
    dropdown.querySelectorAll('input[slot="control"]').forEach((node) => node.remove())
    dropdown.appendChild(input)

    input.value = 'v'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()

    expect(options.map((o) => o.hidden)).toEqual([false, false])
    expect(wrapper.emitted('input')?.[0]?.[0]).toBe('v')
  })

  it('仅处理 fluent-dropdown 自身派发的 change 并更新 v-model', async () => {
    const wrapper = mount(VfkCombobox, {
      props: {
        modelValue: 'vue',
        'onUpdate:modelValue': (val: string) => wrapper.setProps({ modelValue: val }),
      },
    })

    const el = wrapper.find('fluent-dropdown').element
    Object.defineProperty(el, 'value', { configurable: true, get: () => 'react' })

    const inner = document.createElement('span')
    el.appendChild(inner)
    inner.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    el.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['react'])
    expect(wrapper.emitted('change')?.[0]?.[0]).toBe('react')
    expect(wrapper.props('modelValue')).toBe('react')
  })

  it('非 freeform 时输入不匹配文本不会清空选中值，清空输入则提交空字符串', async () => {
    const wrapper = mount(VfkCombobox, {
      props: { modelValue: 'vue' },
    })

    const el = wrapper.find('fluent-dropdown').element
    Object.defineProperty(el, 'value', { configurable: true, get: () => null })
    const input = document.createElement('input')
    input.setAttribute('slot', 'control')
    el.querySelectorAll('input[slot="control"]').forEach((node) => node.remove())
    el.appendChild(input)

    input.value = 'xyz'
    el.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    input.value = ''
    el.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
  })

  it('disabled 时忽略 change 事件', async () => {
    const wrapper = mount(VfkCombobox, {
      props: { modelValue: 'vue', disabled: true },
    })

    const dropdown = wrapper.find('fluent-dropdown')
    expect(dropdown.attributes('disabled')).toBe('')
    Object.defineProperty(dropdown.element, 'value', { configurable: true, get: () => 'react' })
    dropdown.element.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('change')).toBeUndefined()
  })

  it('freeform 模式输入与选项前缀冲突时失焦保留自由输入文本并同步选项与输入框', async () => {
    const wrapper = mount(VfkCombobox, {
      props: {
        freeform: true,
        modelValue: '',
        'onUpdate:modelValue': (val: string) => {
          void wrapper.setProps({ modelValue: val })
        },
      },
      slots: {
        default: () => [
          h(VfkOption, { value: 'vue' }, () => 'Vue'),
          h(VfkOption, { value: 'vite' }, () => 'Vite'),
        ],
      },
    })

    const dropdown = wrapper.find('fluent-dropdown').element as DropdownEl
    const listbox = wrapper.find('fluent-listbox').element
    const options = wrapper.findAll('fluent-option').map((o) => o.element as OptionEl)
    const freeformOption = options[0]
    freeformOption.freeform = true
    const selectOption = vi.fn()
    Object.defineProperty(dropdown, 'listbox', { configurable: true, get: () => listbox })
    Object.defineProperty(dropdown, 'enabledOptions', { configurable: true, get: () => options })
    Object.defineProperty(dropdown, 'selectOption', { configurable: true, value: selectOption })
    Object.defineProperty(dropdown, 'value', { configurable: true, get: () => null })

    const input = replaceControlInput(dropdown)
    input.value = 'v'
    dropdown.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    await nextTick()

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['v'])
    expect(wrapper.emitted('change')?.[0]?.[0]).toBe('v')
    expect(freeformOption.value).toBe('v')
    expect(freeformOption.hidden).toBe(false)
    expect(freeformOption.querySelector('output')?.textContent).toBe('v')
    expect(input.value).toBe('v')
    expect(selectOption).toHaveBeenCalledWith(0, false)
  })

  it('freeform 模式在初始挂载及异步挂接 listbox 与 control 后正确回填初始值', async () => {
    // 场景 1：无 listbox 降级分支，异步挂接 control 后同步回填 freeform 选项与输入框
    const fallbackWrapper = mount(VfkCombobox, {
      props: {
        freeform: true,
        modelValue: '自定义初始值',
      },
      slots: {
        default: () => [h(VfkOption, { value: 'vue' }, () => 'Vue')],
      },
    })

    const fallbackDropdown = fallbackWrapper.find('fluent-dropdown').element as DropdownEl
    const fallbackFreeform = fallbackWrapper.find('fluent-option[freeform]').element as OptionEl
    expect(fallbackFreeform.value).toBe('自定义初始值')
    expect(fallbackFreeform.hidden).toBe(false)
    expect(fallbackFreeform.querySelector('output')?.textContent).toBe('自定义初始值')
    expect(fallbackFreeform.selected).toBe(true)

    const fallbackInput = replaceControlInput(fallbackDropdown)
    await nextTick()
    await Promise.resolve()
    expect(fallbackInput.value).toBe('自定义初始值')

    // 场景 2：异步挂接 listbox 与 control 后重新执行 syncSelectedValue
    const asyncWrapper = mount(VfkCombobox, {
      props: {
        freeform: true,
        modelValue: '异步回填文本',
      },
      slots: {
        default: () => [h(VfkOption, { value: 'vue' }, () => 'Vue')],
      },
    })

    const asyncDropdown = asyncWrapper.find('fluent-dropdown').element as DropdownEl
    const asyncListbox = asyncWrapper.find('fluent-listbox').element
    const asyncOptions = asyncWrapper.findAll('fluent-option').map((o) => o.element as OptionEl)
    const asyncFreeform = asyncOptions[0]
    asyncFreeform.freeform = true
    const selectOption = vi.fn()
    Object.defineProperty(asyncDropdown, 'listbox', { configurable: true, get: () => asyncListbox })
    Object.defineProperty(asyncDropdown, 'enabledOptions', {
      configurable: true,
      get: () => asyncOptions,
    })
    Object.defineProperty(asyncDropdown, 'selectOption', {
      configurable: true,
      value: selectOption,
    })

    const asyncInput = replaceControlInput(asyncDropdown)
    await nextTick()
    await Promise.resolve()

    expect(asyncFreeform.value).toBe('异步回填文本')
    expect(asyncFreeform.hidden).toBe(false)
    expect(asyncFreeform.querySelector('output')?.textContent).toBe('异步回填文本')
    expect(asyncInput.value).toBe('异步回填文本')
    expect(selectOption).toHaveBeenCalledWith(0, false)
  })

  it('中文输入法组合态按 Enter / Escape / ArrowDown / ArrowUp 仅阻止冒泡且保留默认行为', async () => {
    const wrapper = mount(VfkCombobox, {
      props: { modelValue: '' },
      slots: {
        default: () => [h(VfkOption, { value: 'vue' }, () => 'Vue')],
      },
    })

    const dropdown = wrapper.find('fluent-dropdown').element as HTMLElement
    const hostKeydown = vi.fn()
    dropdown.addEventListener('keydown', hostKeydown)

    const input = replaceControlInput(dropdown)
    await nextTick()
    await Promise.resolve()

    // compositionstart ~ compositionend 期间
    input.dispatchEvent(new Event('compositionstart'))
    for (const key of ['Enter', 'Escape', 'ArrowDown', 'ArrowUp']) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      input.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(false)
    }
    expect(hostKeydown).not.toHaveBeenCalled()
    input.dispatchEvent(new Event('compositionend'))

    // event.isComposing 为 true
    const composingEnter = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
      isComposing: true,
    })
    input.dispatchEvent(composingEnter)
    expect(composingEnter.defaultPrevented).toBe(false)
    expect(hostKeydown).not.toHaveBeenCalled()

    // keyCode 为 229
    const keyCodeEnter = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    })
    Object.defineProperty(keyCodeEnter, 'keyCode', { value: 229 })
    input.dispatchEvent(keyCodeEnter)
    expect(keyCodeEnter.defaultPrevented).toBe(false)
    expect(hostKeydown).not.toHaveBeenCalled()

    // 组合态结束后普通方向键正常冒泡
    const arrowDown = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      cancelable: true,
    })
    input.dispatchEvent(arrowDown)
    expect(arrowDown.defaultPrevented).toBe(false)
    expect(hostKeydown).toHaveBeenCalledTimes(1)
  })

  it('删空文本直接按 Enter 不误选首项并清空选中值，先按方向键导航后再按 Enter 正常放行', async () => {
    const wrapper = mount(VfkCombobox, {
      props: {
        modelValue: 'vue',
        'onUpdate:modelValue': (val: string) => {
          void wrapper.setProps({ modelValue: val })
        },
      },
      slots: {
        default: () => [
          h(VfkOption, { value: 'vue' }, () => 'Vue'),
          h(VfkOption, { value: 'react' }, () => 'React'),
        ],
      },
    })

    const dropdown = wrapper.find('fluent-dropdown').element as DropdownEl
    const listbox = wrapper.find('fluent-listbox').element
    const options = wrapper.findAll('fluent-option').map((o) => o.element as OptionEl)
    options.forEach((option) => mockOptionProps(option, option.textContent?.trim() ?? ''))
    const selectOption = vi.fn()
    Object.defineProperty(dropdown, 'listbox', { configurable: true, get: () => listbox })
    Object.defineProperty(dropdown, 'enabledOptions', { configurable: true, get: () => options })
    Object.defineProperty(dropdown, 'selectOption', { configurable: true, value: selectOption })

    const hostKeydown = vi.fn()
    dropdown.addEventListener('keydown', hostKeydown)

    const input = replaceControlInput(dropdown)
    await nextTick()
    await Promise.resolve()

    // 模拟先按方向键再删空，input 变更会重置导航标志
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    hostKeydown.mockClear()
    selectOption.mockClear()

    input.value = ''
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()

    const blockedEnter = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    })
    input.dispatchEvent(blockedEnter)
    await nextTick()

    expect(blockedEnter.defaultPrevented).toBe(true)
    expect(hostKeydown).not.toHaveBeenCalled()
    expect(selectOption).toHaveBeenCalledWith(-1, false)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
    expect(wrapper.emitted('change')?.[0]?.[0]).toBe('')

    // 已为空值时再按 Enter 仍拦截但不重复派发清空事件
    const repeatEnter = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    })
    input.dispatchEvent(repeatEnter)
    await nextTick()
    expect(repeatEnter.defaultPrevented).toBe(true)
    expect(hostKeydown).not.toHaveBeenCalled()
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)

    // 先按 ArrowDown 导航后再按 Enter 应放行给宿主 fluent-dropdown
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    const allowedEnter = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    })
    input.dispatchEvent(allowedEnter)
    expect(allowedEnter.defaultPrevented).toBe(false)
    expect(hostKeydown).toHaveBeenCalledTimes(2)
    expect(hostKeydown.mock.calls[1][0].key).toBe('Enter')
  })

  it('freeform + filter 下已有预设值替换为自定义文本（Enter / 点击 / 失焦）不与旧预设拼接', async () => {
    const createHarness = (initialValue: string, freeform = true) => {
      const wrapper = mount(VfkCombobox, {
        props: {
          freeform,
          filter: true,
          modelValue: initialValue,
          'onUpdate:modelValue': (val: string) => {
            void wrapper.setProps({ modelValue: val })
          },
        },
        slots: {
          default: () => [
            h(VfkOption, { value: '召唤', text: '召唤' }, () => '召唤'),
            h(VfkOption, { value: '心缘积分', text: '心缘积分' }, () => '心缘积分'),
            h(VfkOption, { value: '神眷', text: '神眷' }, () => '神眷'),
          ],
        },
      })

      const dropdown = wrapper.find('fluent-dropdown').element as DropdownEl
      const listbox = wrapper.find('fluent-listbox').element
      const options = wrapper.findAll('fluent-option').map((o) => o.element as OptionEl)
      const freeformOption = freeform ? options[0] : null
      if (freeformOption) {
        freeformOption.freeform = true
        Object.defineProperty(freeformOption, 'text', {
          configurable: true,
          get: () => freeformOption.value.replace(/\s+/g, ' ').trim(),
        })
      }
      for (const option of options) {
        if (option !== freeformOption) {
          mockOptionProps(option, option.getAttribute('text') ?? option.textContent?.trim() ?? '')
        }
      }

      const input = replaceControlInput(dropdown)
      const getEnabledOptions = () => options.filter((o) => !o.disabled)
      const formatDisplayValue = () =>
        options
          .filter((o) => o.selected)
          .map((o) => o.text)
          .join('、')

      const nativeSelectOption = (index = -1, shouldEmit = false) => {
        const enabled = getEnabledOptions()
        enabled.forEach((item, i) => {
          item.selected = i === index
        })
        input.value = formatDisplayValue()
        if (freeformOption) {
          const text = input.value
          const hasMatch = getEnabledOptions().some(
            (o) => !o.freeform && o.text.startsWith(text) && text !== '',
          )
          if (text === '' || hasMatch) {
            freeformOption.value = ''
            freeformOption.selected = false
            freeformOption.hidden = true
          } else {
            freeformOption.value = text
            freeformOption.hidden = false
          }
        }
        if (shouldEmit) {
          dropdown.dispatchEvent(new Event('change', { bubbles: true }))
        }
      }

      Object.defineProperty(dropdown, 'listbox', { configurable: true, get: () => listbox })
      Object.defineProperty(dropdown, 'open', { configurable: true, value: true, writable: true })
      Object.defineProperty(dropdown, 'enabledOptions', {
        configurable: true,
        get: getEnabledOptions,
      })
      Object.defineProperty(dropdown, 'selectOption', {
        configurable: true,
        value: nativeSelectOption,
      })
      Object.defineProperty(dropdown, 'value', {
        configurable: true,
        get: () => getEnabledOptions().find((o) => o.selected)?.value ?? null,
      })

      const presetIndex = freeform ? 2 : 1
      nativeSelectOption(presetIndex, false)

      return { wrapper, dropdown, options, freeformOption, input, getEnabledOptions, nativeSelectOption }
    }

    // 场景 1：已有预设「心缘积分」，输入「百鬼夜行」按 Enter
    const enterCase = createHarness('心缘积分')
    await nextTick()
    enterCase.dropdown.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && enterCase.dropdown.open) {
        enterCase.nativeSelectOption(0, true)
      }
    })
    enterCase.input.value = '百鬼夜行'
    enterCase.input.dispatchEvent(new Event('input', { bubbles: true }))
    enterCase.freeformOption!.value = '百鬼夜行'
    enterCase.freeformOption!.hidden = false
    enterCase.input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    )
    await nextTick()
    expect(enterCase.wrapper.props('modelValue')).toBe('百鬼夜行')
    expect(enterCase.options[2].selected).toBe(false)
    expect(enterCase.input.value).toBe('百鬼夜行')

    // 场景 2：已有预设「心缘积分」，输入「百鬼夜行」点击 freeform 选项
    const clickCase = createHarness('心缘积分')
    await nextTick()
    clickCase.dropdown.addEventListener('click', (event) => {
      const target = (event.target as Element | null)?.closest('fluent-option') as OptionEl | null
      if (target && !target.disabled && clickCase.dropdown.open) {
        const idx = clickCase.getEnabledOptions().indexOf(target)
        clickCase.nativeSelectOption(idx, true)
      }
    })
    clickCase.input.value = '百鬼夜行'
    clickCase.input.dispatchEvent(new Event('input', { bubbles: true }))
    clickCase.freeformOption!.value = '百鬼夜行'
    clickCase.freeformOption!.hidden = false
    clickCase.freeformOption!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(clickCase.wrapper.props('modelValue')).toBe('百鬼夜行')
    expect(clickCase.options[2].selected).toBe(false)

    // 场景 3：已有预设「心缘积分」，输入「百鬼夜行」失焦提交
    const blurCase = createHarness('心缘积分')
    await nextTick()
    blurCase.input.addEventListener('change', () => {
      const enabled = blurCase.getEnabledOptions()
      const idx = enabled.findIndex((o) => o.text === blurCase.input.value)
      blurCase.nativeSelectOption(idx, true)
    })
    blurCase.input.value = '百鬼夜行'
    blurCase.input.dispatchEvent(new Event('input', { bubbles: true }))
    blurCase.freeformOption!.value = '百鬼夜行'
    blurCase.freeformOption!.hidden = false
    blurCase.input.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(blurCase.wrapper.props('modelValue')).toBe('百鬼夜行')
    expect(blurCase.options[2].selected).toBe(false)

    // 场景 4：已有预设「心缘积分」，输入「神」过滤掉旧预设后按 Enter 选中「神眷」
    const presetSwitchCase = createHarness('心缘积分')
    await nextTick()
    presetSwitchCase.dropdown.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && presetSwitchCase.dropdown.open) {
        const enabled = presetSwitchCase.getEnabledOptions()
        const idx = enabled.findIndex((o) => o.value === '神眷')
        presetSwitchCase.nativeSelectOption(idx, true)
      }
    })
    presetSwitchCase.input.value = '神'
    presetSwitchCase.input.dispatchEvent(new Event('input', { bubbles: true }))
    presetSwitchCase.input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    )
    await nextTick()
    expect(presetSwitchCase.wrapper.props('modelValue')).toBe('神眷')
    expect(presetSwitchCase.options[2].selected).toBe(false)
    expect(presetSwitchCase.options[3].selected).toBe(true)

    // 场景 5：已有自定义值「百鬼夜行」，清空输入新自定义值「活动限定」按 Enter
    const customReplaceCase = createHarness('百鬼夜行')
    await nextTick()
    customReplaceCase.dropdown.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && customReplaceCase.dropdown.open) {
        customReplaceCase.nativeSelectOption(0, true)
      }
    })
    customReplaceCase.input.value = '活动限定'
    customReplaceCase.input.dispatchEvent(new Event('input', { bubbles: true }))
    customReplaceCase.freeformOption!.value = '活动限定'
    customReplaceCase.freeformOption!.hidden = false
    customReplaceCase.input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    )
    await nextTick()
    expect(customReplaceCase.wrapper.props('modelValue')).toBe('活动限定')

    // 场景 6：非 freeform 模式输入不匹配文本后失焦，保留原预设值且不清空
    const nonFreeformCase = createHarness('心缘积分', false)
    await nextTick()
    nonFreeformCase.input.addEventListener('change', () => {
      const enabled = nonFreeformCase.getEnabledOptions()
      const idx = enabled.findIndex((o) => o.text === nonFreeformCase.input.value)
      nonFreeformCase.nativeSelectOption(idx, true)
    })
    nonFreeformCase.input.value = '不存在的选项'
    nonFreeformCase.input.dispatchEvent(new Event('input', { bubbles: true }))
    nonFreeformCase.input.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(nonFreeformCase.wrapper.props('modelValue')).toBe('心缘积分')
    expect(nonFreeformCase.wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(nonFreeformCase.options[1].selected).toBe(true)
  })

  it('展开态按 Escape 阻止穿透外层弹窗，关闭态与 IME 组合态正常放行', async () => {
    const outerContainerSpy = vi.fn()
    const documentSpy = vi.fn()
    document.addEventListener('keydown', documentSpy)

    try {
      const wrapper = mount(
        defineComponent({
          components: { VfkCombobox, VfkOption },
          setup: () => ({ onOuterKeydown: outerContainerSpy }),
          template: `
            <div @keydown="onOuterKeydown">
              <VfkCombobox placeholder="选择">
                <VfkOption value="a">A</VfkOption>
              </VfkCombobox>
            </div>
          `,
        }),
        { attachTo: document.body },
      )
      await nextTick()

      const dropdown = wrapper.find('fluent-dropdown').element as HTMLElement & {
        open?: boolean
        listbox?: HTMLElement & { hidePopover?: () => void }
      }
      const listboxEl = wrapper.find('fluent-listbox').element as HTMLElement & {
        hidePopover?: () => void
      }
      listboxEl.hidePopover = vi.fn(() => {
        openState = false
      })
      dropdown.listbox = listboxEl
      const input = document.createElement('input')
      input.setAttribute('slot', 'control')
      dropdown.appendChild(input)
      await nextTick()

      // 模拟底层 FAST keydownHandler 在冒泡阶段同步把 open 置为 false
      let openState = true
      Object.defineProperty(dropdown, 'open', {
        configurable: true,
        get: () => openState,
        set: (val: boolean) => {
          openState = val
        },
      })

      const openEsc = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
      input.dispatchEvent(openEsc)
      expect(openState).toBe(false)
      expect(openEsc.defaultPrevented).toBe(true)
      expect(outerContainerSpy).not.toHaveBeenCalled()
      expect(documentSpy).not.toHaveBeenCalled()

      // 关闭态正常放行
      const closedEsc = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
      input.dispatchEvent(closedEsc)
      expect(closedEsc.defaultPrevented).toBe(false)
      expect(outerContainerSpy).toHaveBeenCalledTimes(1)
      expect(documentSpy).toHaveBeenCalledTimes(1)

      // IME 组合态（展开态下 keyCode: 229）不误调 preventDefault
      openState = true
      const imeEsc = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 })
      input.dispatchEvent(imeEsc)
      expect(imeEsc.defaultPrevented).toBe(false)

      wrapper.unmount()
    } finally {
      document.removeEventListener('keydown', documentSpy)
    }
  })

  it('与 VfkPopover 双向互斥且嵌套在 VfkPopover 内不误关祖先', async () => {
    const { VfkPopover } = await import('../popover')
    const popoverOpen = ref(true)
    const wrapper = mount(
      defineComponent({
        components: { VfkCombobox, VfkOption, VfkPopover },
        setup: () => ({ popoverOpen }),
        template: `
          <div>
            <VfkPopover v-model="popoverOpen" aria-label="同级浮层">
              <button class="pop-trigger" type="button">浮层</button>
              <template #content><p class="pop-content">内容</p></template>
            </VfkPopover>
            <VfkCombobox class="sibling-combo" placeholder="同级组合框">
              <VfkOption value="a">A</VfkOption>
            </VfkCombobox>
          </div>
        `,
      }),
      { attachTo: document.body },
    )
    await nextTick()
    await nextTick()
    expect(popoverOpen.value).toBe(true)

    const comboEl = wrapper.find('.sibling-combo').element as DropdownEl & {
      listbox?: HTMLElement & { hidePopover?: () => void }
    }
    const listboxEl = comboEl.querySelector('fluent-listbox') as HTMLElement & {
      hidePopover?: () => void
    }
    let comboOpen = true
    listboxEl.hidePopover = vi.fn(() => {
      comboOpen = false
    })
    Object.defineProperty(comboEl, 'listbox', { configurable: true, get: () => listboxEl })
    Object.defineProperty(comboEl, 'open', {
      configurable: true,
      get: () => comboOpen,
      set: (val: boolean) => {
        comboOpen = val
      },
    })

    listboxEl.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'open' }))
    await nextTick()
    expect(popoverOpen.value).toBe(false)

    popoverOpen.value = true
    await nextTick()
    await nextTick()
    expect(listboxEl.hidePopover).toHaveBeenCalledTimes(1)
    expect(comboOpen).toBe(false)

    wrapper.unmount()

    const nestedOpen = ref(true)
    const nestedWrapper = mount(
      defineComponent({
        components: { VfkCombobox, VfkOption, VfkPopover },
        setup: () => ({ nestedOpen }),
        template: `
          <VfkPopover v-model="nestedOpen" aria-label="外层浮层">
            <button class="outer-trigger" type="button">外层</button>
            <template #content>
              <VfkCombobox class="inner-combo" placeholder="内层组合框">
                <VfkOption value="x">X</VfkOption>
              </VfkCombobox>
            </template>
          </VfkPopover>
        `,
      }),
      { attachTo: document.body },
    )
    await nextTick()
    await nextTick()
    const innerListbox = nestedWrapper.find('.inner-combo fluent-listbox').element
    innerListbox.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'open' }))
    await nextTick()
    expect(nestedOpen.value).toBe(true)

    innerListbox.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'closed' }))
    nestedWrapper.unmount()
  })

  it('freeform 挂载时 listbox 已就绪但 control 未就绪，不调用 selectOption 且保留观察器直至 control 就绪', async () => {
    for (const initialValue of ['', '自定义文本']) {
      const wrapper = mount(VfkCombobox, {
        props: {
          freeform: true,
          filter: false,
          modelValue: initialValue,
        },
        slots: {
          default: () => [h(VfkOption, { value: 'p1', text: 'Preset 1' }, () => 'Preset 1')],
        },
        attachTo: document.body,
      })

      const dropdown = wrapper.find('fluent-dropdown').element as DropdownEl
      const listbox = wrapper.find('fluent-listbox').element
      const options = wrapper.findAll('fluent-option').map((o) => o.element as OptionEl)
      const freeformOption = options[0]
      freeformOption.freeform = true
      const selectOption = vi.fn(function (this: DropdownEl) {
        // 复现底层 updateFreeformOption 默认读取 this.control.value
        void this.control!.value
      })
      Object.defineProperty(dropdown, 'listbox', {
        configurable: true,
        writable: true,
        value: listbox,
      })
      Object.defineProperty(dropdown, 'enabledOptions', {
        configurable: true,
        get: () => options,
      })
      Object.defineProperty(dropdown, 'selectOption', {
        configurable: true,
        value: selectOption,
      })
      Object.defineProperty(dropdown, 'control', {
        configurable: true,
        writable: true,
        value: undefined,
      })

      // whenDefined 触发 checkHostReady 时 control 仍未就绪，不应抛出异常也不应调用 selectOption
      await customElements.whenDefined('fluent-dropdown')
      await nextTick()
      await Promise.resolve()
      expect(selectOption).not.toHaveBeenCalled()
      if (initialValue === '自定义文本') {
        expect(freeformOption.value).toBe('自定义文本')
        expect(freeformOption.selected).toBe(true)
      }

      // 随后挂接 control 并触发 MutationObserver，安全调用 selectOption 后断开观察器
      const input = replaceControlInput(dropdown)
      await nextTick()
      await Promise.resolve()
      expect(selectOption).toHaveBeenCalledTimes(1)
      if (initialValue === '自定义文本') {
        expect(input.value).toBe('自定义文本')
      }

      // 观察器已断开，后续新增子节点不再重复触发 selectOption
      const marker = document.createElement('span')
      dropdown.appendChild(marker)
      await nextTick()
      await Promise.resolve()
      expect(selectOption).toHaveBeenCalledTimes(1)

      wrapper.unmount()
    }
  })

  it('freeform + :filter="false" 真实挂载到 document.body 全程无未捕获异常', async () => {
    const val = ref('')
    const wrapper = mount(
      defineComponent({
        components: { VfkCombobox, VfkOption },
        setup: () => ({ val }),
        template: `
          <VfkCombobox v-model="val" freeform :filter="false">
            <VfkOption value="p1" text="Preset 1">Preset 1</VfkOption>
          </VfkCombobox>
        `,
      }),
      { attachTo: document.body },
    )

    await customElements.whenDefined('fluent-dropdown')
    await nextTick()
    await Promise.resolve()
    await Promise.resolve()
    expect(wrapper.find('fluent-dropdown').exists()).toBe(true)
    expect(wrapper.find('fluent-option[freeform]').exists()).toBe(true)
    wrapper.unmount()
  })

  it('空输入按 Enter 清空值时，control 未就绪不调用 selectOption 并直接清除选项选中态', async () => {
    const wrapper = mount(VfkCombobox, {
      props: {
        modelValue: 'vue',
        'onUpdate:modelValue': (val: string) => {
          void wrapper.setProps({ modelValue: val })
        },
      },
      slots: {
        default: () => [
          h(VfkOption, { value: 'vue' }, () => 'Vue'),
          h(VfkOption, { value: 'react' }, () => 'React'),
        ],
      },
    })

    const dropdown = wrapper.find('fluent-dropdown').element as DropdownEl
    const listbox = wrapper.find('fluent-listbox').element
    const options = wrapper.findAll('fluent-option').map((o) => o.element as OptionEl)
    const selectOption = vi.fn(function (this: DropdownEl) {
      void this.control!.value
    })
    Object.defineProperty(dropdown, 'listbox', {
      configurable: true,
      writable: true,
      value: listbox,
    })
    Object.defineProperty(dropdown, 'enabledOptions', { configurable: true, get: () => options })
    Object.defineProperty(dropdown, 'selectOption', { configurable: true, value: selectOption })

    const input = replaceControlInput(dropdown)
    await nextTick()
    await Promise.resolve()
    // 清理 setup 阶段 control 就绪时产生的调用计数，聚焦验证后续 control 未就绪时的 Enter 分支
    selectOption.mockClear()

    // 模拟绑定监听后底层 control 引用尚未写入或已被置空
    Object.defineProperty(dropdown, 'control', {
      configurable: true,
      writable: true,
      value: undefined,
    })
    options[0].selected = true
    input.value = ''
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    await nextTick()

    expect(selectOption).not.toHaveBeenCalled()
    expect(options.every((opt) => !opt.selected)).toBe(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
    expect(wrapper.emitted('change')?.[0]?.[0]).toBe('')
  })
})
