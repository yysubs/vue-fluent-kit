import type { ComputedRef, StyleValue } from 'vue'
import type { FloatingAnchor, FloatingPlacement } from '../../utils/floating-position'

/** 锚点提示气泡语义意图 */
export type MessageBubbleIntent = 'neutral' | 'info' | 'success' | 'warning' | 'error'

/** 锚点提示气泡方位 */
export type MessageBubblePlacement = FloatingPlacement

/** 锚点提示气泡支持的外部锚点 */
export type MessageBubbleAnchor = FloatingAnchor

/** 锚点提示气泡关闭原因 */
export type MessageBubbleCloseReason = 'timeout' | 'interact' | 'escape' | 'programmatic'

/** 锚点提示气泡无障碍角色 */
export type MessageBubbleRole = 'status' | 'alert'

/** 气泡表面附加类名类型 */
export type MessageBubbleSurfaceClass =
  | string
  | Record<string, boolean>
  | ReadonlyArray<string | Record<string, boolean> | false | null | undefined>

export interface VfkMessageBubbleProps {
  /** 打开状态，用于 v-model 双向绑定 */
  modelValue?: boolean
  /** 外部锚点（DOM 元素、矩形区域或 { x, y } 视口坐标） */
  anchor?: MessageBubbleAnchor | null
  /** 气泡提示文案，未传默认插槽时生效 */
  message?: string
  /** 语义意图，默认 neutral */
  intent?: MessageBubbleIntent
  /** 气泡方位，默认 top */
  placement?: MessageBubblePlacement
  /** 是否显示指向锚点的箭头，默认 true */
  withArrow?: boolean
  /** 与锚点的基础间距（px），默认 6 */
  offset?: number
  /** 自动关闭毫秒数，默认 1800；设为 0 表示不自动关闭 */
  duration?: number
  /** 下一次外部点击、滚动、按键或窗口失焦时是否自动收起，默认 true */
  closeOnInteract?: boolean
  /** 按 Escape 时是否关闭，默认 true */
  closeOnEscape?: boolean
  /** 是否挂载到 body，默认 true */
  teleport?: boolean
  /** 自定义挂载目标选择器或元素，未指定或目标不可用时默认挂载到 body；仅在 teleport 为 true 时生效 */
  teleportTo?: string | HTMLElement | null
  /** 无障碍角色；未指定时 warning / error 为 alert，其余为 status */
  role?: MessageBubbleRole
  /** 附加到气泡表面元素的类名 */
  surfaceClass?: MessageBubbleSurfaceClass
  /** 附加到气泡表面元素的样式，不会覆盖内部定位坐标 */
  surfaceStyle?: StyleValue
  /** 无障碍名称 */
  ariaLabel?: string
  /** 重复触发标识，打开态下变化时重置自动关闭倒计时 */
  triggerKey?: string | number
}

/** useMessageBubble().show 的可选配置 */
export interface MessageBubbleShowOptions {
  /** 外部锚点 */
  anchor?: MessageBubbleAnchor | null
  /** 语义意图 */
  intent?: MessageBubbleIntent
  /** 气泡方位 */
  placement?: MessageBubblePlacement
  /** 是否显示箭头 */
  withArrow?: boolean
  /** 与锚点的基础间距（px） */
  offset?: number
  /** 自动关闭毫秒数，设为 0 表示不自动关闭 */
  duration?: number
  /** 是否在全局交互时自动收起 */
  closeOnInteract?: boolean
  /** 是否允许按 Escape 关闭 */
  closeOnEscape?: boolean
  /** 是否挂载到 body */
  teleport?: boolean
  /** 自定义挂载目标选择器或元素，未指定或目标不可用时默认挂载到 body；仅在 teleport 为 true 时生效 */
  teleportTo?: string | HTMLElement | null
  /** 无障碍角色 */
  role?: MessageBubbleRole
  /** 附加类名 */
  surfaceClass?: MessageBubbleSurfaceClass
  /** 附加样式 */
  surfaceStyle?: StyleValue
  /** 无障碍名称 */
  ariaLabel?: string
}

/** useMessageBubble() 语义快捷方法的可选配置 */
export type MessageBubbleShortcutOptions = Omit<MessageBubbleShowOptions, 'intent'>

/** useMessageBubble() 维护的响应式气泡状态 */
export interface MessageBubbleState {
  /** 打开状态 */
  open: boolean
  /** 当前锚点 */
  anchor: MessageBubbleAnchor | null
  /** 提示文案 */
  message: string
  /** 语义意图 */
  intent: MessageBubbleIntent
  /** 气泡方位 */
  placement: MessageBubblePlacement
  /** 是否显示箭头 */
  withArrow: boolean
  /** 基础间距（px） */
  offset: number
  /** 自动关闭时长（ms） */
  duration: number
  /** 全局交互时是否收起 */
  closeOnInteract: boolean
  /** 按 Escape 时是否收起 */
  closeOnEscape: boolean
  /** 是否挂载到 body */
  teleport: boolean
  /** 自定义挂载目标选择器或元素，未指定或目标不可用时默认挂载到 body；仅在 teleport 为 true 时生效 */
  teleportTo?: string | HTMLElement | null
  /** 无障碍角色 */
  role?: MessageBubbleRole
  /** 附加类名 */
  surfaceClass?: MessageBubbleSurfaceClass
  /** 附加样式 */
  surfaceStyle?: StyleValue
  /** 无障碍名称 */
  ariaLabel?: string
  /** 重复触发标识 */
  triggerKey: number
}

/** 可直接通过 v-bind 传给 VfkMessageBubble 的属性对象 */
export interface MessageBubbleBindings extends VfkMessageBubbleProps {
  /** 同步更新打开状态的回调 */
  'onUpdate:modelValue': (open: boolean) => void
}

/** useMessageBubble() 返回接口 */
export interface UseMessageBubbleReturn {
  /** 响应式气泡状态 */
  state: MessageBubbleState
  /** 可直接绑定到 <VfkMessageBubble v-bind="bubbleProps" /> 的计算属性 */
  bubbleProps: ComputedRef<MessageBubbleBindings>
  /** 显示锚点提示气泡 */
  show: (message: string, options?: MessageBubbleShowOptions) => void
  /** 显示 neutral 语义提示气泡 */
  neutral: (message: string, options?: MessageBubbleShortcutOptions) => void
  /** 显示 info 语义提示气泡 */
  info: (message: string, options?: MessageBubbleShortcutOptions) => void
  /** 显示 success 语义提示气泡 */
  success: (message: string, options?: MessageBubbleShortcutOptions) => void
  /** 显示 warning 语义提示气泡 */
  warning: (message: string, options?: MessageBubbleShortcutOptions) => void
  /** 显示 error 语义提示气泡 */
  error: (message: string, options?: MessageBubbleShortcutOptions) => void
  /** 关闭当前提示气泡 */
  hide: () => void
}
