import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { VfkSpinButton } from './index'

type FluentInputDom = HTMLElement & {
  value: string
  focus: () => void
  blur: () => void
  select?: () => void
}

const wrappers: VueWrapper[] = []

function mountSpinButton(options: Parameters<typeof mount<typeof VfkSpinButton>>[1] = {}) {
  const wrapper = mount(VfkSpinButton, options)
  wrappers.push(wrapper)
  return wrapper
}

function setInputValue(dom: FluentInputDom, value: string) {
  dom.value = value
  dom.dispatchEvent(new Event('input', { bubbles: true }))
}

afterEach(() => {
  while (wrappers.length > 0) {
    wrappers.pop()?.unmount()
  }
})

describe('VfkSpinButton', () => {
  it('默认渲染文本输入框、decimal 输入模式、spinbutton 语义及步进按钮', () => {
    const wrapper = mountSpinButton({
      props: {
        modelValue: 10,
        min: 0,
        max: 100,
        placeholder: '请输入数量',
      },
    })

    const el = wrapper.find('fluent-text-input')
    expect(el.exists()).toBe(true)
    expect(el.attributes('appearance')).toBe('outline')
    expect(el.attributes('control-size')).toBe('medium')
    expect(el.attributes('type')).toBe('text')
    expect(el.attributes('inputmode')).toBe('decimal')
    expect(el.attributes('role')).toBe('spinbutton')
    expect(el.attributes('aria-valuemin')).toBe('0')
    expect(el.attributes('aria-valuemax')).toBe('100')
    expect(el.attributes('aria-valuenow')).toBe('10')
    expect(el.attributes('placeholder')).toBe('请输入数量')
    expect(wrapper.find('.vfk-spin-button__btn--up').attributes('aria-label')).toBe('增加')
    expect(wrapper.find('.vfk-spin-button__btn--down').attributes('aria-label')).toBe('减少')
    expect(wrapper.find('.vfk-spin-button__btn--up').attributes('tabindex')).toBe('-1')
    expect(wrapper.find('.vfk-spin-button__btn--down').attributes('tabindex')).toBe('-1')
  })

  it('支持受控模式与点击上下步进按钮，并在边界禁用对应按钮', async () => {
    const wrapper = mountSpinButton({
      props: {
        modelValue: 1,
        min: 0,
        max: 2,
        incrementLabel: '加一',
        decrementLabel: '减一',
        'onUpdate:modelValue': (val: number | null) => {
          void wrapper.setProps({ modelValue: val })
        },
      },
    })

    const upBtn = wrapper.find('.vfk-spin-button__btn--up')
    const downBtn = wrapper.find('.vfk-spin-button__btn--down')
    expect(upBtn.attributes('aria-label')).toBe('加一')
    expect(downBtn.attributes('aria-label')).toBe('减一')

    const mousedownEvent = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    upBtn.element.dispatchEvent(mousedownEvent)
    expect(mousedownEvent.defaultPrevented).toBe(true)

    await upBtn.trigger('click')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])
    expect(wrapper.emitted('change')?.at(-1)?.[0]).toBe(2)
    expect(upBtn.attributes('disabled')).toBeDefined()
    expect(downBtn.attributes('disabled')).toBeUndefined()

    await downBtn.trigger('click')
    await nextTick()
    await downBtn.trigger('click')
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(0)
    expect(downBtn.attributes('disabled')).toBeDefined()
    expect(upBtn.attributes('disabled')).toBeUndefined()
  })

  it('支持非受控模式', async () => {
    const wrapper = mountSpinButton({
      props: {
        step: 2,
        min: 0,
      },
    })

    const dom = wrapper.find('fluent-text-input').element as FluentInputDom
    expect(dom.value).toBe('')

    await wrapper.find('.vfk-spin-button__btn--up').trigger('click')
    await nextTick()
    expect(dom.value).toBe('0')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])

    await wrapper.find('.vfk-spin-button__btn--up').trigger('click')
    await nextTick()
    expect(dom.value).toBe('2')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])
  })

  it('支持键盘 ArrowUp、ArrowDown、PageUp、PageDown、Home、End 与 Enter', async () => {
    const wrapper = mountSpinButton({
      props: {
        modelValue: 10,
        min: 0,
        max: 50,
        step: 2,
        stepPage: 10,
        'onUpdate:modelValue': (val: number | null) => {
          void wrapper.setProps({ modelValue: val })
        },
      },
    })

    const el = wrapper.find('fluent-text-input')
    const dom = el.element as FluentInputDom

    await el.trigger('keydown', { key: 'ArrowUp' })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(12)

    await el.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(10)

    await el.trigger('keydown', { key: 'PageUp' })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(20)

    await el.trigger('keydown', { key: 'PageDown' })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(10)

    await el.trigger('keydown', { key: 'End' })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(50)

    await el.trigger('keydown', { key: 'Home' })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(0)

    // IME 组合态按 Enter 不提交
    setInputValue(dom, '25')
    await nextTick()
    await el.trigger('keydown', { key: 'Enter', isComposing: true })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(0)

    // 非 IME 组合态按 Enter 提交
    await el.trigger('keydown', { key: 'Enter', isComposing: false })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(25)
  })

  it('消除十进制浮点误差并支持 precision 舍入与格式化', async () => {
    const floatWrapper = mountSpinButton({
      props: {
        modelValue: 0.1,
        step: 0.2,
        'onUpdate:modelValue': (val: number | null) => {
          void floatWrapper.setProps({ modelValue: val })
        },
      },
    })

    await floatWrapper.find('.vfk-spin-button__btn--up').trigger('click')
    await nextTick()
    expect(floatWrapper.props('modelValue')).toBe(0.3)
    expect((floatWrapper.find('fluent-text-input').element as FluentInputDom).value).toBe('0.3')

    const precisionWrapper = mountSpinButton({
      props: {
        modelValue: 1,
        step: 0.25,
        precision: 2,
        'onUpdate:modelValue': (val: number | null) => {
          void precisionWrapper.setProps({ modelValue: val })
        },
      },
    })

    const dom = precisionWrapper.find('fluent-text-input').element as FluentInputDom
    expect(dom.value).toBe('1.00')

    setInputValue(dom, '3.146')
    await nextTick()
    await precisionWrapper.find('fluent-text-input').trigger('blur')
    await nextTick()
    expect(precisionWrapper.props('modelValue')).toBe(3.15)
    expect(dom.value).toBe('3.15')
  })

  it('输入合法中间态时不覆盖显示文本，也不提前派发数值 input', async () => {
    const wrapper = mountSpinButton({
      props: {
        modelValue: 5,
        'onUpdate:modelValue': (val: number | null) => {
          void wrapper.setProps({ modelValue: val })
        },
      },
    })

    const el = wrapper.find('fluent-text-input')
    const dom = el.element as FluentInputDom

    for (const intermediate of ['-', '1.', '.5']) {
      setInputValue(dom, intermediate)
      await nextTick()
      expect(dom.value).toBe(intermediate)
    }
    expect(wrapper.emitted('input')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    // 提交「.5」时解析为 0.5 并格式化
    await el.trigger('focusout')
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(0.5)
    expect(dom.value).toBe('0.5')

    // 输入完整数字派发数值 input
    setInputValue(dom, '12.5')
    await nextTick()
    expect(wrapper.emitted('input')?.at(-1)?.slice(0, 2)).toEqual([12.5, '12.5'])
  })

  it('提交时执行边界裁剪、非法输入回退与空串置 null', async () => {
    const wrapper = mountSpinButton({
      props: {
        modelValue: 10,
        min: 5,
        max: 20,
        'onUpdate:modelValue': (val: number | null) => {
          void wrapper.setProps({ modelValue: val })
        },
      },
    })

    const el = wrapper.find('fluent-text-input')
    const dom = el.element as FluentInputDom

    // 超出最大值时裁剪到 max
    setInputValue(dom, '99')
    await nextTick()
    await el.trigger('focusout')
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(20)
    expect(dom.value).toBe('20')

    // 小于最小值时裁剪到 min
    setInputValue(dom, '1')
    await nextTick()
    await el.trigger('blur')
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(5)
    expect(dom.value).toBe('5')

    // 非法文本恢复为上次有效值
    setInputValue(dom, 'abc')
    await nextTick()
    await el.trigger('focusout')
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(5)
    expect(dom.value).toBe('5')

    // 清空并提交时置为 null
    setInputValue(dom, '')
    await nextTick()
    expect(wrapper.emitted('input')?.at(-1)?.slice(0, 2)).toEqual([null, ''])
    await el.trigger('focusout')
    await nextTick()
    expect(wrapper.props('modelValue')).toBeNull()
    expect(dom.value).toBe('')
    expect(el.attributes('aria-valuenow')).toBeUndefined()
  })

  it('disabled 与 readonly 状态下禁用步进按钮并忽略键盘与输入操作', async () => {
    const disabledWrapper = mountSpinButton({
      props: {
        modelValue: 5,
        disabled: true,
      },
    })
    const disabledEl = disabledWrapper.find('fluent-text-input')
    expect(disabledEl.attributes('disabled')).toBe('')
    expect(disabledEl.attributes('aria-disabled')).toBe('true')
    expect(disabledWrapper.find('.vfk-spin-button__btn--up').attributes('disabled')).toBeDefined()
    expect(disabledWrapper.find('.vfk-spin-button__btn--down').attributes('disabled')).toBeDefined()
    await disabledEl.trigger('keydown', { key: 'ArrowUp' })
    expect(disabledWrapper.emitted('update:modelValue')).toBeUndefined()

    const readonlyWrapper = mountSpinButton({
      props: {
        modelValue: 5,
        readonly: true,
      },
    })
    const readonlyEl = readonlyWrapper.find('fluent-text-input')
    expect(readonlyEl.attributes('readonly')).toBe('')
    expect(readonlyEl.attributes('aria-readonly')).toBe('true')
    expect(readonlyWrapper.find('.vfk-spin-button__btn--up').attributes('disabled')).toBeDefined()
    expect(readonlyWrapper.find('.vfk-spin-button__btn--down').attributes('disabled')).toBeDefined()
    await readonlyEl.trigger('keydown', { key: 'ArrowUp' })
    setInputValue(readonlyEl.element as FluentInputDom, '99')
    await readonlyEl.trigger('focusout')
    await nextTick()
    expect(readonlyWrapper.emitted('update:modelValue')).toBeUndefined()
    expect((readonlyEl.element as FluentInputDom).value).toBe('5')
  })

  it('hideControls 为 true 时隐藏步进按钮容器', () => {
    const wrapper = mountSpinButton({
      props: {
        modelValue: 3,
        hideControls: true,
      },
    })

    expect(wrapper.find('.vfk-spin-button__controls').exists()).toBe(false)
  })

  it('防护 step <= 0、NaN、Infinity 与 min > max 等异常属性', async () => {
    const wrapper = mountSpinButton({
      props: {
        modelValue: 10,
        step: -5,
        stepPage: Number.NaN,
        min: 100,
        max: 5,
        'onUpdate:modelValue': (val: number | null) => {
          void wrapper.setProps({ modelValue: val })
        },
      },
    })

    const el = wrapper.find('fluent-text-input')
    // min > max 时忽略无效边界
    expect(el.attributes('aria-valuemin')).toBeUndefined()
    expect(el.attributes('aria-valuemax')).toBeUndefined()

    // step <= 0 时回退为 1
    await wrapper.find('.vfk-spin-button__btn--up').trigger('click')
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(11)

    // stepPage 为 NaN 时回退为 effectiveStep * 10 = 10
    await el.trigger('keydown', { key: 'PageUp' })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(21)

    // step 为 Infinity 时回退为 1
    await wrapper.setProps({ step: Number.POSITIVE_INFINITY })
    await wrapper.find('.vfk-spin-button__btn--down').trigger('click')
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(20)

    // min 为 NaN 时忽略下界
    await wrapper.setProps({ min: Number.NaN, max: 30 })
    expect(el.attributes('aria-valuemin')).toBeUndefined()
    expect(el.attributes('aria-valuemax')).toBe('30')
  })

  it('暴露 el、inputRef、focus、blur、select、stepUp 与 stepDown 并支持插槽', async () => {
    const wrapper = mountSpinButton({
      props: {
        modelValue: 4,
        appearance: 'filled-darker',
        size: 'large',
        'onUpdate:modelValue': (val: number | null) => {
          void wrapper.setProps({ modelValue: val })
        },
      },
      slots: {
        default: '权重值',
        start: '<span class="custom-start">#</span>',
      },
    })

    const el = wrapper.find('fluent-text-input')
    const dom = el.element as FluentInputDom
    const focusSpy = vi.spyOn(dom, 'focus')
    const blurSpy = vi.spyOn(dom, 'blur')
    const selectSpy = vi.fn()
    dom.select = selectSpy

    expect(el.attributes('appearance')).toBe('filled-darker')
    expect(el.attributes('control-size')).toBe('large')
    expect(el.text()).toContain('权重值')
    expect(el.find('.custom-start').exists()).toBe(true)

    const exposed = wrapper.vm.$.exposed as {
      el: { value: FluentInputDom | null }
      inputRef: { value: unknown }
      focus: () => void
      blur: () => void
      select: () => void
      stepUp: () => void
      stepDown: () => void
    }
    expect(exposed.el.value).toBe(dom)
    expect(exposed.inputRef.value).toBeTruthy()
    exposed.focus()
    exposed.blur()
    exposed.select()
    expect(focusSpy).toHaveBeenCalledTimes(1)
    expect(blurSpy).toHaveBeenCalledTimes(1)
    expect(selectSpy).toHaveBeenCalledTimes(1)

    exposed.stepUp()
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(5)

    exposed.stepDown()
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(4)
  })

  it('透传 invalid prop 为底层 aria-invalid 属性', async () => {
    const wrapper = mountSpinButton({
      props: { modelValue: 5, invalid: true },
    })

    const el = wrapper.find('fluent-text-input')
    expect(el.attributes('aria-invalid')).toBe('true')

    await wrapper.setProps({ invalid: false })
    expect(el.attributes('aria-invalid')).toBeUndefined()
  })

  it('keyboardStep 为 false 时禁用方向键等步进快捷键，保留 Enter 提交', async () => {
    const wrapper = mountSpinButton({
      props: {
        modelValue: 10,
        min: 0,
        max: 50,
        step: 2,
        keyboardStep: false,
        'onUpdate:modelValue': (val: number | null) => {
          void wrapper.setProps({ modelValue: val })
        },
      },
    })

    const el = wrapper.find('fluent-text-input')
    const dom = el.element as FluentInputDom

    for (const key of ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      dom.dispatchEvent(event)
      await nextTick()
      expect(event.defaultPrevented).toBe(false)
    }
    expect(wrapper.props('modelValue')).toBe(10)

    setInputValue(dom, '22')
    await nextTick()
    await el.trigger('keydown', { key: 'Enter', isComposing: false })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(22)
  })

  it('strict 模式实时拦截非法字符、precision 为 0 小数点、非负负号、超精度小数与越界数值', async () => {
    const wrapper = mountSpinButton({
      props: {
        modelValue: 5,
        min: 0,
        max: 100,
        precision: 0,
        strict: true,
        'onUpdate:modelValue': (val: number | null) => {
          void wrapper.setProps({ modelValue: val })
        },
      },
    })

    const el = wrapper.find('fluent-text-input')
    const dom = el.element as FluentInputDom

    // 非法字符
    setInputValue(dom, '5a')
    await nextTick()
    expect(dom.value).toBe('5')
    expect(wrapper.emitted('reject')?.at(-1)?.slice(0, 3)).toEqual(['invalid', '5a', null])

    // precision === 0 时禁止小数点
    setInputValue(dom, '5.')
    await nextTick()
    expect(dom.value).toBe('5')
    expect(wrapper.emitted('reject')?.at(-1)?.slice(0, 3)).toEqual(['invalid', '5.', null])

    // min >= 0 时禁止负号
    setInputValue(dom, '-')
    await nextTick()
    expect(dom.value).toBe('5')
    expect(wrapper.emitted('reject')?.at(-1)?.slice(0, 3)).toEqual(['invalid', '-', null])

    // 超出 max 即时拒绝并回写
    setInputValue(dom, '101')
    await nextTick()
    expect(dom.value).toBe('5')
    expect(wrapper.emitted('reject')?.at(-1)?.slice(0, 3)).toEqual(['max', '101', 101])

    // 清空允许并派发 null
    setInputValue(dom, '')
    await nextTick()
    expect(dom.value).toBe('')
    expect(wrapper.emitted('input')?.at(-1)?.slice(0, 2)).toEqual([null, ''])

    // 提交空串置 null
    await el.trigger('focusout')
    await nextTick()
    expect(wrapper.props('modelValue')).toBeNull()

    // 小数精度超位即时拒绝
    const decWrapper = mountSpinButton({
      props: {
        modelValue: 1.2,
        min: -10,
        max: 10,
        precision: 2,
        strict: true,
      },
    })
    const decDom = decWrapper.find('fluent-text-input').element as FluentInputDom
    expect(decDom.value).toBe('1.20')

    setInputValue(decDom, '1.234')
    await nextTick()
    expect(decDom.value).toBe('1.20')
    expect(decWrapper.emitted('reject')?.at(-1)?.slice(0, 3)).toEqual(['invalid', '1.234', null])
  })

  it('strict 模式允许多位数下界可达前缀输入，失焦或回车提交时拒绝越界值', async () => {
    const wrapper = mountSpinButton({
      props: {
        modelValue: 20,
        min: 10,
        max: 99,
        precision: 0,
        strict: true,
        'onUpdate:modelValue': (val: number | null) => {
          void wrapper.setProps({ modelValue: val })
        },
      },
    })

    const el = wrapper.find('fluent-text-input')
    const dom = el.element as FluentInputDom

    // 输入可达前缀「1」：暂不拒绝，但不派发越界的 input
    setInputValue(dom, '1')
    await nextTick()
    expect(dom.value).toBe('1')
    expect(wrapper.emitted('reject')).toBeUndefined()
    expect(wrapper.emitted('input')).toBeUndefined()

    // 失焦提交时仍低于 min，回退为 20 并派发 reject('min')
    await el.trigger('focusout')
    await nextTick()
    expect(dom.value).toBe('20')
    expect(wrapper.props('modelValue')).toBe(20)
    expect(wrapper.emitted('reject')?.at(-1)?.slice(0, 3)).toEqual(['min', '1', 1])

    // 再次输入「1」后继续键入「5」可正常提交
    setInputValue(dom, '1')
    await nextTick()
    setInputValue(dom, '15')
    await nextTick()
    expect(dom.value).toBe('15')
    expect(wrapper.emitted('input')?.at(-1)?.slice(0, 2)).toEqual([15, '15'])
    await el.trigger('keydown', { key: 'Enter', isComposing: false })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe(15)
  })

  it('strict 模式在 IME 组合输入期间暂缓改写，组合结束后再执行校验', async () => {
    const wrapper = mountSpinButton({
      props: {
        modelValue: 8,
        min: 0,
        max: 100,
        precision: 0,
        strict: true,
      },
    })

    const el = wrapper.find('fluent-text-input')
    const dom = el.element as FluentInputDom

    dom.dispatchEvent(new Event('compositionstart', { bubbles: true }))
    setInputValue(dom, '一')
    await nextTick()
    expect(dom.value).toBe('一')
    expect(wrapper.emitted('reject')).toBeUndefined()

    dom.dispatchEvent(new Event('compositionend', { bubbles: true }))
    await nextTick()
    expect(dom.value).toBe('8')
    expect(wrapper.emitted('reject')?.at(-1)?.slice(0, 3)).toEqual(['invalid', '一', null])
    expect(el.attributes('aria-invalid')).toBeUndefined()
  })

  it('strict 模式支持正负小数区间可达前缀并拦截不可达小数前缀', async () => {
    // 正小数区间 [1.5, 2.5]：键入 1 -> 1. -> 1.8 可正常输入并提交
    const posWrapper = mountSpinButton({
      props: {
        modelValue: 2,
        min: 1.5,
        max: 2.5,
        precision: 2,
        strict: true,
        'onUpdate:modelValue': (val: number | null) => {
          void posWrapper.setProps({ modelValue: val })
        },
      },
    })
    const posEl = posWrapper.find('fluent-text-input')
    const posDom = posEl.element as FluentInputDom

    setInputValue(posDom, '1')
    await nextTick()
    expect(posDom.value).toBe('1')
    expect(posWrapper.emitted('reject')).toBeUndefined()

    setInputValue(posDom, '1.')
    await nextTick()
    expect(posDom.value).toBe('1.')
    expect(posWrapper.emitted('reject')).toBeUndefined()

    setInputValue(posDom, '1.8')
    await nextTick()
    expect(posDom.value).toBe('1.8')
    expect(posWrapper.emitted('reject')).toBeUndefined()
    await posEl.trigger('keydown', { key: 'Enter', isComposing: false })
    await nextTick()
    expect(posWrapper.props('modelValue')).toBe(1.8)

    // [0.25, 0.75]：0 -> 0. -> 0.2 -> 0.25 放行，0.1 即时拒绝 min
    const fracWrapper = mountSpinButton({
      props: {
        modelValue: 0.5,
        min: 0.25,
        max: 0.75,
        precision: 2,
        strict: true,
      },
    })
    const fracDom = fracWrapper.find('fluent-text-input').element as FluentInputDom
    for (const step of ['0', '0.', '0.2', '0.25']) {
      setInputValue(fracDom, step)
      await nextTick()
      expect(fracDom.value).toBe(step)
    }
    expect(fracWrapper.emitted('reject')).toBeUndefined()

    setInputValue(fracDom, '0.1')
    await nextTick()
    expect(fracDom.value).toBe('0.25')
    expect(fracWrapper.emitted('reject')?.at(-1)?.slice(0, 3)).toEqual(['min', '0.1', 0.1])

    // [0.3, 0.75]：0.2 覆盖 [0.2, 0.3)，开区间端点 0.3 不相交，即时拒绝 min
    const openEdgeWrapper = mountSpinButton({
      props: {
        modelValue: 0.5,
        min: 0.3,
        max: 0.75,
        precision: 2,
        strict: true,
      },
    })
    const openEdgeDom = openEdgeWrapper.find('fluent-text-input').element as FluentInputDom
    setInputValue(openEdgeDom, '0.2')
    await nextTick()
    expect(openEdgeDom.value).toBe('0.50')
    expect(openEdgeWrapper.emitted('reject')?.at(-1)?.slice(0, 3)).toEqual(['min', '0.2', 0.2])

    // 负小数区间 [-2.5, -1.5]：- -> -1 -> -1. -> -1.8 放行
    const negWrapper = mountSpinButton({
      props: {
        modelValue: -2,
        min: -2.5,
        max: -1.5,
        precision: 2,
        strict: true,
      },
    })
    const negDom = negWrapper.find('fluent-text-input').element as FluentInputDom
    for (const step of ['-', '-1', '-1.', '-1.8']) {
      setInputValue(negDom, step)
      await nextTick()
      expect(negDom.value).toBe(step)
    }
    expect(negWrapper.emitted('reject')).toBeUndefined()

    // [-10, -0.5]：- -> -0 -> -0. -> -0.5 放行，-0.4 即时拒绝 max
    const negZeroWrapper = mountSpinButton({
      props: {
        modelValue: -2,
        min: -10,
        max: -0.5,
        precision: 1,
        strict: true,
      },
    })
    const negZeroDom = negZeroWrapper.find('fluent-text-input').element as FluentInputDom
    for (const step of ['-', '-0', '-0.', '-0.5']) {
      setInputValue(negZeroDom, step)
      await nextTick()
      expect(negZeroDom.value).toBe(step)
    }
    expect(negZeroWrapper.emitted('reject')).toBeUndefined()

    setInputValue(negZeroDom, '-0.4')
    await nextTick()
    expect(negZeroDom.value).toBe('-0.5')
    expect(negZeroWrapper.emitted('reject')?.at(-1)?.slice(0, 3)).toEqual(['max', '-0.4', -0.4])

    // [10, 99] 带小数精度：1.5 已含小数点且不可能到达 10，即时拒绝 min
    const dotUnreachableWrapper = mountSpinButton({
      props: {
        modelValue: 20,
        min: 10,
        max: 99,
        precision: 2,
        strict: true,
      },
    })
    const dotUnreachableDom = dotUnreachableWrapper.find('fluent-text-input').element as FluentInputDom
    setInputValue(dotUnreachableDom, '1.5')
    await nextTick()
    expect(dotUnreachableDom.value).toBe('20.00')
    expect(dotUnreachableWrapper.emitted('reject')?.at(-1)?.slice(0, 3)).toEqual(['min', '1.5', 1.5])
  })

  it('strict 模式粘贴溢出 Infinity 的超长数字串时即时拦截并回写', async () => {
    const wrapper = mountSpinButton({
      props: {
        modelValue: 5,
        min: -100,
        max: 100,
        precision: 0,
        strict: true,
      },
    })
    const dom = wrapper.find('fluent-text-input').element as FluentInputDom

    const hugePos = '9'.repeat(400)
    setInputValue(dom, hugePos)
    await nextTick()
    expect(dom.value).toBe('5')
    expect(wrapper.emitted('reject')?.at(-1)?.slice(0, 3)).toEqual(['max', hugePos, null])

    const hugeNeg = `-${'9'.repeat(400)}`
    setInputValue(dom, hugeNeg)
    await nextTick()
    expect(dom.value).toBe('5')
    expect(wrapper.emitted('reject')?.at(-1)?.slice(0, 3)).toEqual(['min', hugeNeg, null])
  })
})
