import type { ComputedRef, Ref } from 'vue'

/** 对话框模态类型，对齐官方 fluent-dialog type */
export type DialogType = 'modal' | 'non-modal' | 'alert'

/** 对话框语义外观 */
export type DialogTone = 'neutral' | 'danger'

/** 命令式对话框操作按钮外观 */
export type DialogActionAppearance =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'subtle'
  | 'transparent'

export interface VfkDialogProps {
  /** 打开状态，用于 v-model 双向绑定 */
  modelValue?: boolean
  /** 模态类型：普通模态、非模态或警报对话框 */
  type?: DialogType
  /** 语义外观，设为 danger 时呈现危险警示描边与标题色 */
  tone?: DialogTone
  /** 是否允许点击遮罩关闭；未指定时 modal 默认 true，alert 默认 false，non-modal 始终不触发 */
  closeOnBackdrop?: boolean
  /** 是否允许按 Escape 关闭；未指定时 modal 默认 true，alert 与 non-modal 默认 false */
  closeOnEscape?: boolean
  /** 打开态内容切换标识，变化时重新聚焦内部 [autofocus] 或首个可聚焦元素 */
  focusKey?: string | number
  /** 对话框的无障碍名称，未传 ariaLabelledby 且内部有标题时自动关联 VfkDialogBody 的标题 */
  ariaLabel?: string
  /** 外部标题元素的 id，优先级高于内部标题自动关联 */
  ariaLabelledby?: string
  /** 外部描述元素的 id */
  ariaDescribedby?: string
  /** 面板最大宽度，默认沿用官方 600px */
  maxWidth?: string
}

export interface VfkDialogBodyProps {
  /** 标题文案，未传 #title 插槽时生效 */
  title?: string
  /** 是否在标题右侧渲染内置关闭按钮 */
  closable?: boolean
  /** 关闭按钮的无障碍名称 */
  closeLabel?: string
}

/** 命令式对话框底部操作按钮配置 */
export interface DialogAction<T = string> {
  /** 点击该按钮时返回的解析值 */
  value: T
  /** 按钮显示文案 */
  label: string
  /** 按钮外观 */
  appearance?: DialogActionAppearance
  /** 是否使用危险警示色样式 */
  danger?: boolean
  /** 打开或切换至当前项时是否默认聚焦此按钮 */
  autofocus?: boolean
  /** 是否禁用该按钮 */
  disabled?: boolean
}

/** 命令式对话框公共配置 */
export interface DialogBaseOptions {
  /** 自定义条目 id；未传入时由控制器自动生成 */
  id?: string
  /** 标题文案 */
  title?: string
  /** 正文提示内容 */
  message?: string
  /** 模态类型 */
  type?: DialogType
  /** 语义外观 */
  tone?: DialogTone
  /** 面板最大宽度 */
  maxWidth?: string
  /** 是否显示右上角内置关闭按钮 */
  closable?: boolean
  /** 关闭按钮的无障碍名称 */
  closeLabel?: string
  /** 是否允许点击遮罩关闭 */
  closeOnBackdrop?: boolean
  /** 是否允许按 Escape 关闭 */
  closeOnEscape?: boolean
  /** 对话框无障碍名称 */
  ariaLabel?: string
}

/** 命令式 alert 提示框配置 */
export interface DialogAlertOptions extends DialogBaseOptions {
  /** 确认按钮文案 */
  confirmText?: string
}

/** 命令式 confirm 确认框配置 */
export interface DialogConfirmOptions extends DialogBaseOptions {
  /** 确认按钮文案 */
  confirmText?: string
  /** 取消按钮文案 */
  cancelText?: string
  /** 默认聚焦取消按钮（适用于危险不可逆操作） */
  focusCancel?: boolean
}

/** 命令式自定义对话框配置 */
export interface DialogOpenOptions<T = string> extends DialogBaseOptions {
  /** 底部操作按钮列表 */
  actions?: DialogAction<T>[]
  /** 点击关闭按钮、遮罩或按 Escape 取消时返回的解析值 */
  dismissValue?: T
}

/** 命令式队列中的规范化条目类型 */
export type DialogQueueKind = 'alert' | 'confirm' | 'open'

/** 供 VfkDialogHost 渲染的队列条目 */
export interface DialogQueueItem {
  /** 条目唯一标识 */
  readonly id: string
  /** 条目来源方法类型 */
  readonly kind: DialogQueueKind
  /** 标题文案 */
  readonly title?: string
  /** 正文提示内容 */
  readonly message?: string
  /** 模态类型 */
  readonly type: DialogType
  /** 语义外观 */
  readonly tone: DialogTone
  /** 面板最大宽度 */
  readonly maxWidth?: string
  /** 是否显示关闭按钮 */
  readonly closable: boolean
  /** 关闭按钮无障碍名称 */
  readonly closeLabel?: string
  /** 是否允许点击遮罩关闭 */
  readonly closeOnBackdrop?: boolean
  /** 是否允许按 Escape 关闭 */
  readonly closeOnEscape?: boolean
  /** 对话框无障碍名称 */
  readonly ariaLabel?: string
  /** 自定义操作按钮列表（kind 为 open 时生效） */
  readonly actions: readonly DialogAction<unknown>[]
  /** 确认按钮文案（kind 为 alert / confirm 时生效） */
  readonly confirmText?: string
  /** 取消按钮文案（kind 为 confirm 时生效） */
  readonly cancelText?: string
  /** confirm 是否默认聚焦取消按钮 */
  readonly focusCancel: boolean
}

/** 命令式对话框队列控制器 */
export interface DialogController {
  /** 当前队首条目，队列为空时为 null */
  current: ComputedRef<DialogQueueItem | null>
  /** 当前完整队列只读视图 */
  queue: Readonly<Ref<readonly DialogQueueItem[]>>
  /** 当前队列长度 */
  count: ComputedRef<number>
  /** 打开提示对话框，确认或关闭后完成 */
  alert: (messageOrOptions: string | DialogAlertOptions) => Promise<void>
  /** 打开确认对话框，确认返回 true，取消或关闭返回 false */
  confirm: (messageOrOptions: string | DialogConfirmOptions) => Promise<boolean>
  /** 打开自定义操作按钮对话框，取消或关闭时返回 dismissValue */
  open: <T = string>(options: DialogOpenOptions<T>) => Promise<T | undefined>
  /** 关闭队首项或指定 id 的条目 */
  close: (id?: string) => void
  /** 清空全部待处理条目并按取消结果结束其 Promise */
  clear: () => void
}

export interface VfkDialogHostProps {
  /** 外部对话框控制器；未传入时由宿主内部创建并注入 */
  controller?: DialogController
  /** 关闭按钮默认无障碍名称 */
  closeLabel?: string
  /** 默认确认按钮文案 */
  confirmLabel?: string
  /** 默认取消按钮文案 */
  cancelLabel?: string
}
