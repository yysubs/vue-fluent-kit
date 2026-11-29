/** 尺寸，对齐官方 fluent-slider size */
export type SliderSize = 'small' | 'medium'

/** 方向，对齐官方 fluent-slider orientation */
export type SliderOrientation = 'horizontal' | 'vertical'

export interface VfkSliderProps {
  /** 当前数值，用于 v-model 双向绑定；不传时为非受控用法，初始值取官方默认的区间中点 */
  modelValue?: number
  /** 最小值，默认 0 */
  min?: number
  /** 最大值，默认 100 */
  max?: number
  /** 步长，不传时官方按 1 递增且轨道不显示刻度 */
  step?: number
  /** 尺寸 */
  size?: SliderSize
  /** 方向 */
  orientation?: SliderOrientation
  /** 是否禁用 */
  disabled?: boolean
  /** 生成读屏用的 aria-valuetext，入参为当前数值 */
  valueTextFormatter?: (value: number) => string
}
