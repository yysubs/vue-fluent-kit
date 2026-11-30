/** 消息语义：info 中性提示、success 成功、warning 警告、error 错误 */
export type ToastIntent = 'info' | 'success' | 'warning' | 'error'

/** 消息外观：bar 窄条 / body 卡片 */
export type ToastAppearance = 'bar' | 'body'

/** 消息容器的屏幕位置（六向） */
export type ToastPosition =
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end'

/** 单条消息的数据模型，用于 VfkToaster 的 v-model 数组与 useToaster 命令式调用 */
export interface VfkToastItem {
  /** 唯一标识，不传时由 VfkToaster 按数组下标兜底生成渲染 key */
  id?: string | number
  /** 标题 */
  title?: string
  /** 正文 */
  body?: string
  /** 语义，默认 info */
  intent?: ToastIntent
  /** 外观，默认 bar */
  appearance?: ToastAppearance
  /**
   * 自动关闭毫秒数，设为 0 表示不自动关闭；
   * 不传时使用 VfkToaster 的 timeout
   */
  timeout?: number
  /** 是否显示关闭按钮，默认 true */
  closable?: boolean
  /** 关闭按钮的无障碍名称，默认「关闭」，可由 VfkToaster 统一覆盖 */
  closeLabel?: string
}

export interface VfkToastProps {
  /** 标题 */
  title?: string
  /** 正文 */
  body?: string
  /** 语义，默认 info */
  intent?: ToastIntent
  /** 外观，默认 bar */
  appearance?: ToastAppearance
  /** 是否显示关闭按钮，默认 true */
  closable?: boolean
  /** 关闭按钮的无障碍名称，默认「关闭」 */
  closeLabel?: string
  /** 是否处于离场动画状态（由 VfkToaster 内部管理） */
  leaving?: boolean
}

export interface VfkToasterProps {
  /** 消息列表，用于 v-model 双向绑定，默认空数组 */
  modelValue?: VfkToastItem[]
  /** 屏幕位置，默认 bottom-end */
  position?: ToastPosition
  /** 自动关闭毫秒数（消息未单独指定 timeout 时生效），默认 3000，设为 0 表示不自动关闭 */
  timeout?: number
  /** 悬停时是否暂停该条消息的自动关闭倒计时，默认 true */
  pauseOnHover?: boolean
  /** 是否将容器挂载到 body，默认 false；开启后会脱离局部主题容器，失去继承的主题变量 */
  teleport?: boolean
  /** 关闭按钮的无障碍名称，默认「关闭」 */
  closeLabel?: string
}
