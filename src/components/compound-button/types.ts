import type { ButtonAppearance, ButtonShape, ButtonSize, ButtonType } from '../button/types'

export interface VfkCompoundButtonProps {
  /** 按钮外观 */
  appearance?: ButtonAppearance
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
  /** 仅图标模式，不传时根据插槽自动判断 */
  iconOnly?: boolean
}
