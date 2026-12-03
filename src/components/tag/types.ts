/** 标签外观 */
export type TagAppearance = 'filled' | 'outline' | 'brand'

/** 标签尺寸：extra-small 20px、small 24px、medium 32px */
export type TagSize = 'extra-small' | 'small' | 'medium'

/** 标签形状 */
export type TagShape = 'rounded' | 'circular'

export interface VfkTagProps {
  /** 标签外观 */
  appearance?: TagAppearance
  /** 标签尺寸 */
  size?: TagSize
  /** 标签形状 */
  shape?: TagShape
  /** 是否展示选中样式（仅视觉状态，不承载交互） */
  selected?: boolean
  /** 是否显示关闭按钮 */
  dismissible?: boolean
  /** 关闭按钮的无障碍名称，默认「关闭」 */
  dismissLabel?: string
  /** 是否禁用 */
  disabled?: boolean
}

export interface VfkInteractionTagProps {
  /** 标签外观 */
  appearance?: TagAppearance
  /** 标签尺寸 */
  size?: TagSize
  /** 标签形状 */
  shape?: TagShape
  /** 受控选中状态，用于 v-model:selected；不传时由组件内部记录切换结果 */
  selected?: boolean
  /** 是否显示关闭按钮 */
  dismissible?: boolean
  /** 关闭按钮的无障碍名称，默认「关闭」 */
  dismissLabel?: string
  /** 是否禁用 */
  disabled?: boolean
}
