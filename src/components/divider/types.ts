/** 排列方向，对齐官方 fluent-divider orientation */
export type DividerOrientation = 'horizontal' | 'vertical'

/** 文字位置，对齐官方 fluent-divider align-content */
export type DividerAlignContent = 'center' | 'start' | 'end'

/** 外观，对齐官方 fluent-divider appearance */
export type DividerAppearance = 'strong' | 'brand' | 'subtle'

/** 角色，separator 表示语义分隔，presentation 表示纯装饰 */
export type DividerRole = 'separator' | 'presentation'

export interface VfkDividerProps {
  /** 排列方向 */
  orientation?: DividerOrientation
  /** 带文字时文字在线上的位置 */
  alignContent?: DividerAlignContent
  /** 外观，不传为官方默认线条 */
  appearance?: DividerAppearance
  /** 两端各留 12px */
  inset?: boolean
  /** 角色 */
  role?: DividerRole
}
