/** 横幅语义类型，对齐官方 fluent-message-bar intent */
export type MessageBarIntent = 'info' | 'success' | 'warning' | 'error'

/** 横幅排版，对齐官方 fluent-message-bar layout */
export type MessageBarLayout = 'singleline' | 'multiline'

/** 横幅形状，对齐官方 fluent-message-bar shape */
export type MessageBarShape = 'rounded' | 'square'

export interface VfkMessageBarProps {
  /** 语义类型，影响底色、边框与内置图标 */
  intent?: MessageBarIntent
  /** 排版：单行或带操作区的多行 */
  layout?: MessageBarLayout
  /** 圆角形状 */
  shape?: MessageBarShape
  /** 是否按 intent 渲染内置状态图标，未传 #icon 插槽时生效 */
  icon?: boolean
  /** 是否在行尾渲染内置关闭按钮 */
  dismissible?: boolean
  /** 关闭按钮的无障碍名称 */
  dismissLabel?: string
}
