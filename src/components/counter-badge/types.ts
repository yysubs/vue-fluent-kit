import type { BadgeAppearance, BadgeColor, BadgeShape, BadgeSize } from '../badge/types'

/** 计数徽标外观，与 VfkBadge 一致 */
export type CounterBadgeAppearance = BadgeAppearance

/** 计数徽标语义颜色，与 VfkBadge 一致 */
export type CounterBadgeColor = BadgeColor

/** 计数徽标尺寸，与 VfkBadge 一致，tiny 与 extra-small 为纯圆点 */
export type CounterBadgeSize = BadgeSize

/** 计数徽标形状，与 VfkBadge 一致 */
export type CounterBadgeShape = BadgeShape

export interface VfkCounterBadgeProps {
  /** 计数，为 0 且未开 showZero 时徽标内容为空 */
  count?: number
  /** 超过该值时显示为「99+」形式 */
  overflowCount?: number
  /** 计数为 0 时是否显示 */
  showZero?: boolean
  /** 只显示圆点，不显示数字 */
  dot?: boolean
  /** 外观 */
  appearance?: CounterBadgeAppearance
  /** 语义颜色 */
  color?: CounterBadgeColor
  /** 尺寸 */
  size?: CounterBadgeSize
  /** 形状 */
  shape?: CounterBadgeShape
}
