/** 空状态外观 */
export type EmptyStateAppearance = 'dashed' | 'plain'

/** 空状态尺寸 */
export type EmptyStateSize = 'small' | 'medium' | 'large'

/** 空状态内容对齐方式 */
export type EmptyStateAlign = 'center' | 'start'

export interface VfkEmptyStateProps {
  /** 标题文案，未传 #title 插槽时生效 */
  title?: string
  /** 描述文案，未传 #default 插槽时生效 */
  description?: string
  /** 容器外观 */
  appearance?: EmptyStateAppearance
  /** 容器尺寸与内边距档位 */
  size?: EmptyStateSize
  /** 内容水平对齐方式 */
  align?: EmptyStateAlign
}
