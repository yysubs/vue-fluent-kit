import type { InputAppearance, InputSize } from '../input/types'

/** 步进输入框视觉外观（与 VfkInput 一致） */
export type SpinButtonAppearance = InputAppearance

/** 步进输入框尺寸（与 VfkInput 一致） */
export type SpinButtonSize = InputSize

/** 严格数值录入模式下触发 reject 事件的原因 */
export type SpinButtonRejectReason = 'invalid' | 'min' | 'max'

export interface VfkSpinButtonProps {
  /** 当前数值，用于 v-model 双向绑定 */
  modelValue?: number | null
  /** 允许的最小值，非有限数值或大于 max 时忽略 */
  min?: number
  /** 允许的最大值，非有限数值或小于 min 时忽略 */
  max?: number
  /** 单次步进增量，默认 1，非法值回退为 1 */
  step?: number
  /** 翻页步进增量，默认 step * 10，非法值回退为 step * 10 */
  stepPage?: number
  /** 显示与舍入的小数位数，仅接受 0 到 100 之间的非负有限整数 */
  precision?: number
  /** 视觉外观 */
  appearance?: InputAppearance
  /** 控件尺寸 */
  size?: InputSize
  /** 占位提示文字 */
  placeholder?: string
  /** 是否禁用 */
  disabled?: boolean
  /** 是否只读 */
  readonly?: boolean
  /** 是否必填 */
  required?: boolean
  /** 是否处于校验错误状态 */
  invalid?: boolean
  /** 是否启用键盘步进键（ArrowUp/Down、PageUp/Down、Home/End），默认 true */
  keyboardStep?: boolean
  /** 是否开启严格数值录入模式，实时拦截非法字符与越界数值并派发 reject 事件 */
  strict?: boolean
  /** 表单字段名 */
  name?: string
  /** 是否隐藏右侧上下步进按钮 */
  hideControls?: boolean
  /** 增加按钮的无障碍名称（aria-label） */
  incrementLabel?: string
  /** 减少按钮的无障碍名称（aria-label） */
  decrementLabel?: string
}
