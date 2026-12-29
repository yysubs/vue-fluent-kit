import type { StyleValue } from 'vue'
import type { FloatingPlacement } from '../../utils/floating-position'

/** 浮层外观：normal 中性、inverted 反色、brand 品牌色 */
export type PopoverAppearance = 'normal' | 'inverted' | 'brand'

/** 浮层尺寸：控制内边距，small 12px / medium 16px / large 20px */
export type PopoverSize = 'small' | 'medium' | 'large'

/** 浮层方位：上下与内联起止方向，-start / -end 表示与触发元素的对齐侧 */
export type PopoverPlacement = FloatingPlacement

/** 浮层语义角色 */
export type PopoverRole = 'dialog' | 'alertdialog' | 'region' | 'note'

/** 浮层表面附加类名类型 */
export type PopoverSurfaceClass =
  | string
  | Record<string, boolean>
  | ReadonlyArray<string | Record<string, boolean> | false | null | undefined>

export interface VfkPopoverProps {
  /** 打开状态，用于 v-model 双向绑定；不传时为非受控 */
  modelValue?: boolean
  /** 浮层方位，默认 bottom-start */
  placement?: PopoverPlacement
  /** 浮层外观，默认 normal */
  appearance?: PopoverAppearance
  /** 浮层尺寸，默认 medium */
  size?: PopoverSize
  /** 是否渲染指向触发元素的箭头，默认 false */
  withArrow?: boolean
  /** 是否允许点击触发元素切换浮层，默认 true */
  openOnClick?: boolean
  /** 悬停触发元素时打开浮层，默认 false */
  openOnHover?: boolean
  /** 悬停移出后延迟关闭时间（ms），默认 200 */
  hoverCloseDelay?: number
  /** 点击浮层与触发元素之外的区域时关闭，默认 true */
  closeOnOutsideClick?: boolean
  /** 按 Escape 关闭浮层，默认 true */
  closeOnEscape?: boolean
  /** 浮层与触发元素的基础间距（px），默认 4 */
  offset?: number
  /** 将浮层挂载到 body，默认 false；开启后脱离局部主题容器 */
  teleport?: boolean
  /** 附加到浮层表面元素的类名，开启 teleport 后同样生效 */
  surfaceClass?: PopoverSurfaceClass
  /** 附加到浮层表面元素的样式，不会覆盖内部定位坐标 */
  surfaceStyle?: StyleValue
  /** 浮层语义角色，默认 dialog */
  role?: PopoverRole
  /** 浮层的无障碍名称，role 为 dialog / alertdialog 时建议传入 */
  ariaLabel?: string
  /** 浮层内部标题元素的 id，优先级高于 ariaLabel */
  ariaLabelledby?: string
}
