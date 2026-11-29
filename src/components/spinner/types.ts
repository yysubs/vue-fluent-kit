/** 外观，对齐官方 fluent-spinner appearance */
export type SpinnerAppearance = 'primary' | 'inverted'

/** 尺寸，对齐官方 fluent-spinner size */
export type SpinnerSize = 'tiny' | 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large' | 'huge'

export interface VfkSpinnerProps {
  /** 尺寸 */
  size?: SpinnerSize
  /** 外观 */
  appearance?: SpinnerAppearance
}
