/** 标签排版尺寸，对齐官方 fluent-label size */
export type LabelSize = 'small' | 'medium' | 'large'

/** 标签字重，对齐官方 fluent-label weight */
export type LabelWeight = 'regular' | 'semibold'

export interface VfkLabelProps {
  /** 排版尺寸 */
  size?: LabelSize
  /** 字重 */
  weight?: LabelWeight
  /** 是否在行尾追加必填星号 */
  required?: boolean
  /** 关联控件被禁用时的置灰样式 */
  disabled?: boolean
}
