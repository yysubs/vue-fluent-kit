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
})
