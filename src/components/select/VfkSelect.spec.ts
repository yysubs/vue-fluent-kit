import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref, type PropType } from 'vue'
import { VfkOption, VfkSelect, type SelectModelValue } from './index'

describe('VfkSelect / VfkOption', () => {
  it('注册 fluent-dropdown、fluent-listbox 与 fluent-option 并正确映射属性', () => {
    expect(customElements.get('fluent-dropdown')).toBeDefined()
    expect(customElements.get('fluent-listbox')).toBeDefined()
    expect(customElements.get('fluent-option')).toBeDefined()

    const wrapper = mount(VfkSelect, {
      props: {
        appearance: 'filled-darker',
        size: 'large',
        placeholder: '请选择环境',
        required: true,
        name: 'env',
      },
      slots: {
        default: () => [h(VfkOption, { value: 'dev' }, () => '开发')],
        indicator: () => h('span', { class: 'custom-arrow' }, 'v'),
      },
    })

    const dropdown = wrapper.find('fluent-dropdown')
    expect(dropdown.exists()).toBe(true)
    expect(dropdown.attributes('initial-display')).toBe('')
    expect(dropdown.attributes('type')).toBe('dropdown')
    expect(dropdown.attributes('appearance')).toBe('filled-darker')
    expect(dropdown.attributes('size')).toBe('large')
    expect(dropdown.attributes('placeholder')).toBe('请选择环境')
    expect(dropdown.attributes('required')).toBe('')
    expect(dropdown.attributes('name')).toBe('env')
    expect(dropdown.find('fluent-listbox').exists()).toBe(true)
    expect(dropdown.find('[slot="indicator"] .custom-arrow').exists()).toBe(true)
  })

  it('默认 outline 不输出 appearance 属性，并同步 VfkOption 选中状态', async () => {
    const Host = defineComponent({
      components: { VfkSelect, VfkOption },
      setup() {
        const value = ref('beta')
        return { value }
      },
      template: `
        <VfkSelect v-model="value" placeholder="选择版本">
          <VfkOption value="alpha">Alpha</VfkOption>
          <VfkOption value="beta" text="Beta">
            Beta
            <template #description>测试通道</template>
          </VfkOption>
          <VfkOption value="rc" disabled>RC</VfkOption>
        </VfkSelect>
      `,
    })

    const wrapper = mount(Host)
    await nextTick()

    const dropdown = wrapper.find('fluent-dropdown')
    expect(dropdown.attributes('appearance')).toBeUndefined()

    const options = wrapper.findAll('fluent-option')
    expect(options).toHaveLength(3)
    expect((options[0].element as HTMLElement & { selected: boolean }).selected).toBe(false)
    expect((options[1].element as HTMLElement & { selected: boolean }).selected).toBe(true)
    expect(options[1].attributes('text')).toBe('Beta')
    expect(options[1].find('[slot="description"]').text()).toBe('测试通道')
    expect(options[2].attributes('disabled')).toBe('')

    wrapper.vm.value = 'alpha'
    await nextTick()
    expect((options[0].element as HTMLElement & { selected: boolean }).selected).toBe(true)
    expect((options[1].element as HTMLElement & { selected: boolean }).selected).toBe(false)
  })

  it('底层派发 change 事件时更新 v-model 并触发 change', async () => {
    const value = ref<SelectModelValue>('a')
    const wrapper = mount(VfkSelect, {
      props: {
        modelValue: value.value,
        'onUpdate:modelValue': (val: SelectModelValue) => {
          value.value = val
        },
      },
      slots: {
        default: () => [
          '<fluent-option value="a">A</fluent-option>',
          '<fluent-option value="b">B</fluent-option>',
        ],
      },
    })

    const el = wrapper.find('fluent-dropdown').element as HTMLElement & { value: string | null }
    Object.defineProperty(el, 'value', { configurable: true, get: () => 'b' })
    el.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['b'])
    expect(wrapper.emitted('change')?.[0]?.[0]).toBe('b')
    expect(value.value).toBe('b')
  })

  it('disabled 时忽略 change 事件并保持禁用属性', async () => {
    const wrapper = mount(VfkSelect, {
      props: {
        modelValue: 'a',
        disabled: true,
      },
    })

    const dropdown = wrapper.find('fluent-dropdown')
    expect(dropdown.attributes('disabled')).toBe('')

    const el = dropdown.element as HTMLElement
    Object.defineProperty(el, 'value', { configurable: true, get: () => 'b' })
    el.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('change')).toBeUndefined()
  })

  it('展开态按 Escape 阻止穿透外层弹窗，关闭态与 IME 组合态正常放行', async () => {
    const outerContainerSpy = vi.fn()
    const documentSpy = vi.fn()
    document.addEventListener('keydown', documentSpy)

    try {
      const wrapper = mount(
        defineComponent({
          components: { VfkSelect, VfkOption },
          setup: () => ({ onOuterKeydown: outerContainerSpy }),
          template: `
            <div @keydown="onOuterKeydown">
              <VfkSelect placeholder="请选择">
                <VfkOption value="a">A</VfkOption>
              </VfkSelect>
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
      let openState = true
      listboxEl.hidePopover = vi.fn(() => {
        openState = false
      })
      dropdown.listbox = listboxEl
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
      dropdown.dispatchEvent(openEsc)
      expect(openState).toBe(false)
      expect(openEsc.defaultPrevented).toBe(true)
      expect(outerContainerSpy).not.toHaveBeenCalled()
      expect(documentSpy).not.toHaveBeenCalled()

      const closedEsc = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
      dropdown.dispatchEvent(closedEsc)
      expect(closedEsc.defaultPrevented).toBe(false)
      expect(outerContainerSpy).toHaveBeenCalledTimes(1)
      expect(documentSpy).toHaveBeenCalledTimes(1)

      openState = true
      const imeEsc = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
        isComposing: true,
      })
      dropdown.dispatchEvent(imeEsc)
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
        components: { VfkSelect, VfkOption, VfkPopover },
        setup: () => ({ popoverOpen }),
        template: `
          <div>
            <VfkPopover v-model="popoverOpen" aria-label="同级浮层">
              <button class="pop-trigger" type="button">浮层</button>
              <template #content><p class="pop-content">内容</p></template>
            </VfkPopover>
            <VfkSelect class="sibling-select" placeholder="同级下拉">
              <VfkOption value="a">A</VfkOption>
            </VfkSelect>
          </div>
        `,
      }),
      { attachTo: document.body },
    )
    await nextTick()
    await nextTick()
    expect(popoverOpen.value).toBe(true)

    const selectEl = wrapper.find('.sibling-select').element as HTMLElement & {
      open?: boolean
      listbox?: HTMLElement & { hidePopover?: () => void }
    }
    const listboxEl = selectEl.querySelector('fluent-listbox') as HTMLElement & {
      hidePopover?: () => void
    }
    let selectOpen = true
    listboxEl.hidePopover = vi.fn(() => {
      selectOpen = false
    })
    selectEl.listbox = listboxEl
    Object.defineProperty(selectEl, 'open', {
      configurable: true,
      get: () => selectOpen,
      set: (val: boolean) => {
        selectOpen = val
      },
    })

    // 展开同级 VfkSelect 自动关闭 VfkPopover
    listboxEl.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'open' }))
    await nextTick()
    expect(popoverOpen.value).toBe(false)

    // 再打开 VfkPopover 自动关闭同级 VfkSelect
    popoverOpen.value = true
    await nextTick()
    await nextTick()
    expect(listboxEl.hidePopover).toHaveBeenCalledTimes(1)
    expect(selectOpen).toBe(false)

    wrapper.unmount()

    // 嵌套在 VfkPopover 内的 VfkSelect 展开时不关闭祖先浮层
    const nestedOpen = ref(true)
    const nestedWrapper = mount(
      defineComponent({
        components: { VfkSelect, VfkOption, VfkPopover },
        setup: () => ({ nestedOpen }),
        template: `
          <VfkPopover v-model="nestedOpen" aria-label="外层浮层">
            <button class="outer-trigger" type="button">外层</button>
            <template #content>
              <VfkSelect class="inner-select" placeholder="内层下拉">
                <VfkOption value="x">X</VfkOption>
              </VfkSelect>
            </template>
          </VfkPopover>
        `,
      }),
      { attachTo: document.body },
    )
    await nextTick()
    await nextTick()
    const innerListbox = nestedWrapper.find('.inner-select fluent-listbox').element
    innerListbox.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'open' }))
    await nextTick()
    expect(nestedOpen.value).toBe(true)

    innerListbox.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'closed' }))
    nestedWrapper.unmount()
  })

  it('multiple 模式同步原生属性，并在多轮微任务后保持初始数组选中态', async () => {
    const selected = ref<string[]>(['alpha', 'beta'])
    const wrapper = mount(
      defineComponent({
        components: { VfkSelect, VfkOption },
        setup: () => ({ selected }),
        template: `
          <VfkSelect v-model="selected" multiple placeholder="选择多项">
            <VfkOption value="alpha">Alpha</VfkOption>
            <VfkOption value="beta">Beta</VfkOption>
            <VfkOption value="gamma">Gamma</VfkOption>
          </VfkSelect>
        `,
      }),
      { attachTo: document.body },
    )

    await nextTick()
    await Promise.resolve()
    await Promise.resolve()
    await nextTick()

    const dropdown = wrapper.find('fluent-dropdown')
    expect(dropdown.attributes('multiple')).toBe('')

    const options = wrapper.findAll('fluent-option').map(
      (node) => node.element as HTMLElement & { value: string; selected: boolean },
    )
    expect(options.map((o) => o.selected)).toEqual([true, true, false])

    wrapper.unmount()
  })

  it('multiple 模式派发数组 v-model / change，支持清空及受控回滚与禁用拦截', async () => {
    const value = ref<SelectModelValue>(['a'])
    const wrapper = mount(VfkSelect, {
      props: {
        multiple: true,
        modelValue: value.value,
        'onUpdate:modelValue': (val: SelectModelValue) => {
          value.value = val
        },
      },
      slots: {
        default: () => [
          h(VfkOption, { value: 'a' }, () => 'A'),
          h(VfkOption, { value: 'b' }, () => 'B'),
          h(VfkOption, { value: 'c' }, () => 'C'),
        ],
      },
    })
    await nextTick()

    const dropdown = wrapper.find('fluent-dropdown').element as HTMLElement
    const optionEls = wrapper.findAll('fluent-option').map(
      (node) => node.element as HTMLElement & { value: string; selected: boolean },
    )

    // 模拟勾选 b 后触发 change
    optionEls[1].selected = true
    dropdown.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['a', 'b']])
    expect(wrapper.emitted('change')?.at(-1)?.[0]).toEqual(['a', 'b'])
    expect(value.value).toEqual(['a', 'b'])

    // 全部取消选中派发空数组
    optionEls.forEach((o) => {
      o.selected = false
    })
    dropdown.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
    expect(value.value).toEqual([])

    // 受控模式父级未更新时在下一轮微任务恢复选项状态
    const controlled = mount(VfkSelect, {
      props: {
        multiple: true,
        modelValue: ['a'],
      },
      slots: {
        default: () => [
          h(VfkOption, { value: 'a' }, () => 'A'),
          h(VfkOption, { value: 'b' }, () => 'B'),
        ],
      },
    })
    await nextTick()
    const ctrlDropdown = controlled.find('fluent-dropdown').element as HTMLElement
    const ctrlOptions = controlled.findAll('fluent-option').map(
      (node) => node.element as HTMLElement & { value: string; selected: boolean },
    )
    ctrlOptions[0].selected = false
    ctrlOptions[1].selected = true
    ctrlDropdown.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(ctrlOptions.map((o) => o.selected)).toEqual([true, false])

    // 禁用态忽略多选变更
    const disabledWrapper = mount(VfkSelect, {
      props: {
        multiple: true,
        disabled: true,
        modelValue: ['a'],
      },
      slots: {
        default: () => [
          h(VfkOption, { value: 'a' }, () => 'A'),
          h(VfkOption, { value: 'b' }, () => 'B'),
        ],
      },
    })
    await nextTick()
    const disabledOpts = disabledWrapper.findAll('fluent-option').map(
      (node) => node.element as HTMLElement & { value: string; selected: boolean },
    )
    disabledOpts[1].selected = true
    disabledWrapper.find('fluent-dropdown').element.dispatchEvent(
      new Event('change', { bubbles: true }),
    )
    await nextTick()
    expect(disabledWrapper.emitted('update:modelValue')).toBeUndefined()
    expect(disabledWrapper.emitted('change')).toBeUndefined()
    expect(disabledOpts.map((o) => o.selected)).toEqual([true, false])
  })

  it('泛型 @change 分别按 string / string[] 推演，动态从 multiple 切回单选也会微任务复核', async () => {
    type SingleProps = Parameters<typeof VfkSelect<false>>[0]
    type MultiProps = Parameters<typeof VfkSelect<true>>[0]
    const singlePropsCheck: Pick<SingleProps, 'modelValue' | 'onUpdate:modelValue' | 'onChange'> = {
      modelValue: 'a',
      'onUpdate:modelValue': (val: string) => {
        void val
      },
      onChange: (val: string, event: Event) => {
        void val
        void event
      },
    }
    const multiPropsCheck: Pick<MultiProps, 'multiple' | 'modelValue' | 'onUpdate:modelValue' | 'onChange'> = {
      multiple: true,
      modelValue: ['a'],
      'onUpdate:modelValue': (val: string[]) => {
        void val
      },
      onChange: (val: string[], event: Event) => {
        void val
        void event
      },
    }
    expect(singlePropsCheck.modelValue).toBe('a')
    expect(multiPropsCheck.modelValue).toEqual(['a'])

    const singleChanges: SelectModelValue[] = []
    const multiChanges: SelectModelValue[] = []
    const singleWrapper = mount(VfkSelect, {
      props: {
        modelValue: 'a',
        onChange: (val: SelectModelValue) => {
          singleChanges.push(val)
        },
      },
      slots: {
        default: () => [h(VfkOption, { value: 'a' }, () => 'A'), h(VfkOption, { value: 'b' }, () => 'B')],
      },
    })
    const singleEl = singleWrapper.find('fluent-dropdown').element as HTMLElement & {
      value: string | null
    }
    Object.defineProperty(singleEl, 'value', { configurable: true, get: () => 'b' })
    singleEl.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(singleChanges).toEqual(['b'])

    const multiWrapper = mount(VfkSelect, {
      props: {
        multiple: true,
        modelValue: ['a'],
        onChange: (val: SelectModelValue) => {
          multiChanges.push(val)
        },
      },
      slots: {
        default: () => [h(VfkOption, { value: 'a' }, () => 'A'), h(VfkOption, { value: 'b' }, () => 'B')],
      },
    })
    const multiOpts = multiWrapper.findAll('fluent-option').map(
      (node) => node.element as HTMLElement & { value: string; selected: boolean },
    )
    multiOpts[1].selected = true
    multiWrapper.find('fluent-dropdown').element.dispatchEvent(
      new Event('change', { bubbles: true }),
    )
    await nextTick()
    expect(multiChanges).toEqual([['a', 'b']])

    // 动态将 multiple 从 true 切回 false 时，即便异步队列提前清空 selected，微任务复核后仍恢复受控单选值
    const switchWrapper = mount(
      defineComponent({
        components: { VfkSelect, VfkOption },
        props: {
          multiple: Boolean,
          modelValue: {
            type: [String, Array] as PropType<string | string[]>,
            default: 'beta',
          },
        },
        template: `
          <VfkSelect :multiple="multiple" :model-value="modelValue">
            <VfkOption value="alpha">Alpha</VfkOption>
            <VfkOption value="beta">Beta</VfkOption>
          </VfkSelect>
        `,
      }),
      {
        props: { multiple: true, modelValue: ['alpha', 'beta'] },
        attachTo: document.body,
      },
    )
    await nextTick()
    const dropdownEl = switchWrapper.find('fluent-dropdown').element as HTMLElement & {
      control?: { value?: string }
    }
    if (!dropdownEl.control) {
      dropdownEl.control = { value: '' }
    }
    const switchOpts = switchWrapper.findAll('fluent-option').map(
      (node) => node.element as HTMLElement & { value: string; selected: boolean },
    )
    expect(switchOpts.map((o) => o.selected)).toEqual([true, true])

    await switchWrapper.setProps({ multiple: false, modelValue: 'beta' })
    // 模拟底层 listbox 在切换 multiple 后的首个 microtask 重置所有 option.selected
    void Promise.resolve().then(() => {
      for (const opt of switchOpts) {
        opt.selected = false
      }
    })
    await Promise.resolve()
    await Promise.resolve()
    await nextTick()
    await Promise.resolve()
    await Promise.resolve()

    expect(switchOpts.map((o) => o.selected)).toEqual([false, true])
    switchWrapper.unmount()
  })

  function setupSelectEnterHarness(options: {
    multiple?: boolean
    disabled?: boolean
    modelValue?: SelectModelValue
  } = {}) {
    const wrapper = mount(VfkSelect, {
      props: {
        multiple: options.multiple ?? false,
        disabled: options.disabled ?? false,
        modelValue: options.modelValue ?? (options.multiple ? ['a'] : 'a'),
      },
      slots: {
        default: () => [
          h(VfkOption, { value: 'a' }, () => 'Alpha'),
          h(VfkOption, { value: 'b' }, () => 'Beta'),
        ],
      },
      attachTo: document.body,
    })

    const dropdown = wrapper.find('fluent-dropdown').element as HTMLElement & {
      open?: boolean
      value: string | null
      control?: HTMLElement | null
      listbox?: HTMLElement & {
        showPopover?: () => void
        hidePopover?: () => void
        togglePopover?: (options?: boolean) => boolean
      }
      selectOption?: (index?: number, shouldEmit?: boolean) => void
    }
    const listbox = wrapper.find('fluent-listbox').element as HTMLElement & {
      showPopover?: () => void
      hidePopover?: () => void
      togglePopover?: (options?: boolean) => boolean
    }
    const control = document.createElement('button')
    control.setAttribute('type', 'button')
    control.setAttribute('slot', 'control')
    control.setAttribute('aria-expanded', 'false')
    dropdown.querySelectorAll('button[slot="control"]').forEach((node) => node.remove())
    dropdown.appendChild(control)

    let openState = false
    let currentValue = options.multiple ? 'a' : 'a'
    const emitBeforeToggle = (newState: 'open' | 'closed') => {
      listbox.dispatchEvent(Object.assign(new Event('beforetoggle'), { newState }))
    }
    const emitToggle = (newState: 'open' | 'closed') => {
      listbox.dispatchEvent(Object.assign(new Event('toggle'), { newState }))
    }
    const showPopover = vi.fn(() => {
      openState = true
      emitBeforeToggle('open')
      emitToggle('open')
    })
    const hidePopover = vi.fn(() => {
      openState = false
      emitBeforeToggle('closed')
      emitToggle('closed')
    })
    const togglePopover = vi.fn(() => {
      if (openState) {
        hidePopover()
      } else {
        showPopover()
      }
      return openState
    })
    const hostClickSpy = vi.fn(() => {
      if (options.disabled) {
        return
      }
      togglePopover()
    })

    listbox.showPopover = showPopover
    listbox.hidePopover = hidePopover
    listbox.togglePopover = togglePopover
    Object.defineProperty(dropdown, 'control', { configurable: true, writable: true, value: control })
    Object.defineProperty(dropdown, 'listbox', { configurable: true, get: () => listbox })
    Object.defineProperty(dropdown, 'value', { configurable: true, get: () => currentValue })
    Object.defineProperty(dropdown, 'open', {
      configurable: true,
      get: () => openState,
      set: (val: boolean) => {
        openState = val
      },
    })
    dropdown.selectOption = vi.fn(() => {
      currentValue = 'b'
    })
    dropdown.addEventListener('click', hostClickSpy)

    return {
      wrapper,
      dropdown,
      listbox,
      control,
      showPopover,
      hidePopover,
      togglePopover,
      hostClickSpy,
      getOpen: () => openState,
      setOpen: (val: boolean) => {
        openState = val
        control.setAttribute('aria-expanded', val ? 'true' : 'false')
      },
    }
  }

  it('收起态按 Enter 阻止原生合成 click 并保持展开与 aria-expanded="true"', async () => {
    const h = setupSelectEnterHarness()
    try {
      h.dropdown.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !h.getOpen()) {
          h.showPopover()
        }
      })

      const keydown = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
      h.control.dispatchEvent(keydown)
      expect(keydown.defaultPrevented).toBe(true)
      expect(h.showPopover).toHaveBeenCalledTimes(1)
      expect(h.getOpen()).toBe(true)
      expect(h.control.getAttribute('aria-expanded')).toBe('true')

      const keypress = new KeyboardEvent('keypress', { key: 'Enter', bubbles: true, cancelable: true })
      h.control.dispatchEvent(keypress)
      expect(keypress.defaultPrevented).toBe(true)

      const syntheticClick = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 })
      h.control.dispatchEvent(syntheticClick)
      expect(syntheticClick.defaultPrevented).toBe(true)
      expect(h.hostClickSpy).not.toHaveBeenCalled()
      expect(h.togglePopover).not.toHaveBeenCalled()
      expect(h.getOpen()).toBe(true)
      expect(h.control.getAttribute('aria-expanded')).toBe('true')
    } finally {
      h.wrapper.unmount()
    }
  })

  it('展开态单选按 Enter 确认选值后同步更新 aria-expanded="false" 并阻止合成 click 重开', async () => {
    const outerKeydownAriaStates: Array<string | null> = []
    const onOuterKeydown = () => {
      outerKeydownAriaStates.push(h.control.getAttribute('aria-expanded'))
    }
    const h = setupSelectEnterHarness()
    document.addEventListener('keydown', onOuterKeydown)
    try {
      h.setOpen(true)
      h.dropdown.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && h.getOpen()) {
          h.dropdown.selectOption?.(1, true)
          h.hidePopover()
        }
      })

      const keydown = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
      h.control.dispatchEvent(keydown)
      expect(keydown.defaultPrevented).toBe(true)
      expect(h.hidePopover).toHaveBeenCalledTimes(1)
      expect(h.getOpen()).toBe(false)
      expect(outerKeydownAriaStates).toEqual(['false'])

      const keypress = new KeyboardEvent('keypress', { key: 'Enter', bubbles: true, cancelable: true })
      h.control.dispatchEvent(keypress)
      expect(keypress.defaultPrevented).toBe(true)

      const syntheticClick = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 })
      h.control.dispatchEvent(syntheticClick)
      expect(syntheticClick.defaultPrevented).toBe(true)
      expect(h.hostClickSpy).not.toHaveBeenCalled()
      expect(h.togglePopover).not.toHaveBeenCalled()
      expect(h.getOpen()).toBe(false)
      expect(h.control.getAttribute('aria-expanded')).toBe('false')
    } finally {
      document.removeEventListener('keydown', onOuterKeydown)
      h.wrapper.unmount()
    }
  })

  it('展开态多选按 Enter 切换选项后拦截合成 click 以保持展开', async () => {
    const h = setupSelectEnterHarness({ multiple: true, modelValue: ['a'] })
    try {
      h.setOpen(true)
      h.dropdown.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && h.getOpen()) {
          h.dropdown.selectOption?.(1, true)
        }
      })

      const keydown = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
      h.control.dispatchEvent(keydown)
      expect(keydown.defaultPrevented).toBe(true)

      const syntheticClick = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 })
      h.control.dispatchEvent(syntheticClick)
      expect(syntheticClick.defaultPrevented).toBe(true)
      expect(h.hostClickSpy).not.toHaveBeenCalled()
      expect(h.togglePopover).not.toHaveBeenCalled()
      expect(h.getOpen()).toBe(true)
      expect(h.control.getAttribute('aria-expanded')).toBe('true')
    } finally {
      h.wrapper.unmount()
    }
  })

  it('正常放行鼠标点击、选项点击、keyup 与宏任务后的程序化点击、禁用态及 IME 组合态 Enter', async () => {
    vi.useFakeTimers()
    const h = setupSelectEnterHarness()
    try {
      // 1. Enter 后紧跟鼠标点击（detail: 1）正常放行
      h.control.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
      const mouseClick = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })
      h.control.dispatchEvent(mouseClick)
      expect(mouseClick.defaultPrevented).toBe(false)
      expect(h.hostClickSpy).toHaveBeenCalledTimes(1)

      // 2. Enter 后先出现 mousedown 再点击，正常放行
      h.hostClickSpy.mockClear()
      h.control.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
      h.control.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
      const clickAfterMousedown = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 })
      h.control.dispatchEvent(clickAfterMousedown)
      expect(clickAfterMousedown.defaultPrevented).toBe(false)
      expect(h.hostClickSpy).toHaveBeenCalledTimes(1)

      // 3. Enter 后点击选项节点正常放行
      h.hostClickSpy.mockClear()
      const optionEl = h.wrapper.find('fluent-option').element
      h.control.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
      const optionClick = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 })
      optionEl.dispatchEvent(optionClick)
      expect(optionClick.defaultPrevented).toBe(false)
      expect(h.hostClickSpy).toHaveBeenCalledTimes(1)

      // 4. keyup(Enter) 之后的程序化 click(detail: 0) 正常放行
      h.hostClickSpy.mockClear()
      h.control.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
      h.control.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true, cancelable: true }))
      const clickAfterKeyup = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 })
      h.control.dispatchEvent(clickAfterKeyup)
      expect(clickAfterKeyup.defaultPrevented).toBe(false)
      expect(h.hostClickSpy).toHaveBeenCalledTimes(1)

      // 5. 下一宏任务后的程序化 click(detail: 0) 正常放行
      h.hostClickSpy.mockClear()
      h.control.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
      vi.runAllTimers()
      const clickNextTask = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 })
      h.control.dispatchEvent(clickNextTask)
      expect(clickNextTask.defaultPrevented).toBe(false)
      expect(h.hostClickSpy).toHaveBeenCalledTimes(1)

      // 6. IME 组合态（isComposing / keyCode: 229）不阻止默认行为且不触发合成 click 拦截
      h.setOpen(false)
      h.hostClickSpy.mockClear()
      const composingEnter = new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
        isComposing: true,
      })
      h.control.dispatchEvent(composingEnter)
      expect(composingEnter.defaultPrevented).toBe(false)

      h.setOpen(false)
      const keyCodeEnter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
      Object.defineProperty(keyCodeEnter, 'keyCode', { value: 229 })
      h.control.dispatchEvent(keyCodeEnter)
      expect(keyCodeEnter.defaultPrevented).toBe(false)
      const afterImeClick = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 })
      h.control.dispatchEvent(afterImeClick)
      expect(afterImeClick.defaultPrevented).toBe(false)
      expect(h.hostClickSpy).toHaveBeenCalledTimes(1)

      // 7. 卸载时清理挂起的定时器
      h.control.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
      expect(vi.getTimerCount()).toBe(1)
      h.wrapper.unmount()
      expect(vi.getTimerCount()).toBe(0)

      // 8. 禁用态 Enter 正常放行
      const disabledHarness = setupSelectEnterHarness({ disabled: true })
      try {
        const disabledEnter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
        disabledHarness.control.dispatchEvent(disabledEnter)
        expect(disabledEnter.defaultPrevented).toBe(false)
      } finally {
        disabledHarness.wrapper.unmount()
      }
    } finally {
      vi.useRealTimers()
      h.wrapper.unmount()
    }
  })
})
