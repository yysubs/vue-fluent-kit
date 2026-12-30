/** 按钮视觉外观，secondary 对应官方默认样式 */
export type ButtonAppearance = 'secondary' | 'primary' | 'outline' | 'subtle' | 'transparent'

/** 按钮语义色调，neutral 沿用外观默认配色 */
export type ButtonTone = 'neutral' | 'danger' | 'success'

/** 按钮圆角形状 */
export type ButtonShape = 'rounded' | 'circular' | 'square'

/** 按钮尺寸 */
export type ButtonSize = 'small' | 'medium' | 'large'

/** 原生按钮类型 */
export type ButtonType = 'button' | 'submit' | 'reset'

/** 悬浮按钮组锚定角落 */
export type FabGroupPosition = 'bottom-end' | 'bottom-start' | 'top-end' | 'top-start'

/** 悬浮按钮组排列方向 */
export type FabGroupDirection = 'column' | 'row'

export interface VfkButtonProps {
  /** 按钮外观 */
  appearance?: ButtonAppearance
  /** 语义色调，可与全部外观组合使用 */
  tone?: ButtonTone
  /** 按钮形状 */
  shape?: ButtonShape
  /** 按钮尺寸 */
  size?: ButtonSize
  /** 原生按钮类型 */
  type?: ButtonType
  /** 是否禁用 */
  disabled?: boolean
  /** 禁用但保留键盘聚焦，便于屏幕阅读器读取 */
  disabledFocusable?: boolean
  /** 加载中状态：展示旋转指示器、保留语义配色并阻止点击与表单提交 */
  loading?: boolean
  /** 仅图标加载态且未显式提供 aria-label / aria-labelledby 时的无障碍名称 */
  loadingLabel?: string
  /** 仅图标模式，不传时根据插槽与加载态自动判断 */
  iconOnly?: boolean
}

export interface VfkFabGroupProps {
  /** 锚定角落位置，默认 bottom-end */
  position?: FabGroupPosition
  /** 子按钮排列方向，默认 column */
  direction?: FabGroupDirection
  /** 同时设置水平与垂直边距，映射到 --vfk-fab-offset-x / --vfk-fab-offset-y */
  offset?: string
  /** 水平边距，优先于 offset */
  offsetX?: string
  /** 垂直边距，优先于 offset */
  offsetY?: string
  /** 是否使用 fixed 视口定位并避让安全区；设为 false 时使用 absolute 供局部容器定位 */
  fixed?: boolean
  /** 按钮组无障碍名称 */
  ariaLabel?: string
}
