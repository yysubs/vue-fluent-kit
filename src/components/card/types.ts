/** 卡片外观 */
export type CardAppearance = 'filled' | 'filled-alternative' | 'outline' | 'subtle'

/** 卡片尺寸 */
export type CardSize = 'small' | 'medium' | 'large'

export interface VfkCardProps {
  /** 卡片外观 */
  appearance?: CardAppearance
  /** 卡片尺寸 */
  size?: CardSize
  /** 是否展示选中样式（仅视觉状态） */
  selected?: boolean
  /** 是否禁用 */
  disabled?: boolean
  /** 是否让整张卡片成为点击区域 */
  interactive?: boolean
}

export interface VfkCardHeaderProps {
  /** 标题文案，未传 #header 插槽时生效 */
  header?: string
  /** 说明文案，未传 #description 插槽时生效 */
  description?: string
}
