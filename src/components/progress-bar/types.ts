/** 进度条厚度，medium（2px）、large（4px）及库扩展 extra-large（8px） */
export type ProgressBarThickness = 'medium' | 'large' | 'extra-large'

/** 进度条形状，对齐官方 fluent-progress-bar shape */
export type ProgressBarShape = 'rounded' | 'square'

/** 进度条状态色，对齐官方 fluent-progress-bar validation-state */
export type ProgressBarValidationState = 'success' | 'warning' | 'error'

export interface VfkProgressBarProps {
  /** 当前进度，不传为不确定进度 */
  value?: number
  /** 最小值，默认 0 */
  min?: number
  /** 最大值，默认 100 */
  max?: number
  /** 厚度 */
  thickness?: ProgressBarThickness
  /** 形状 */
  shape?: ProgressBarShape
  /** 状态配色，不传使用品牌色 */
  validationState?: ProgressBarValidationState
}
