/** 图标颜色，对齐官方 fluent-rating-display color */
export type RatingDisplayColor = 'neutral' | 'brand' | 'marigold'

/** 尺寸，对齐官方 fluent-rating-display size */
export type RatingDisplaySize = 'small' | 'medium' | 'large'

export interface VfkRatingDisplayProps {
  /** 评分值，按 0.5 取整后显示 */
  value?: number
  /** 满分，决定图标数量，需为大于 1 的整数 */
  max?: number
  /** 评价数量，按当前语言格式化后显示；不传时不显示 */
  count?: number
  /** 图标颜色 */
  color?: RatingDisplayColor
  /** 尺寸 */
  size?: RatingDisplaySize
  /** 是否只显示一个按比例填充的图标 */
  compact?: boolean
}
