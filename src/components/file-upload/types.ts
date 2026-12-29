/** 文件上传形态：dropzone 独立拖放区，button 按钮触发，overlay 整卡拖放蒙层容器 */
export type FileUploadVariant = 'dropzone' | 'button' | 'overlay'

/** 文件被拒绝的原因 */
export type FileUploadRejectReason = 'accept' | 'max-size' | 'max-files'

/** 被拒绝的文件项及拒绝原因 */
export interface FileUploadRejectedItem {
  /** 被拒绝的文件对象 */
  file: File
  /** 拒绝原因 */
  reason: FileUploadRejectReason
}

export interface VfkFileUploadProps {
  /** 组件形态，默认 'dropzone' */
  variant?: FileUploadVariant
  /** 允许的文件类型，逗号分隔，支持扩展名（如 .json）、通配 MIME（如 image/*）或精确 MIME */
  accept?: string
  /** 是否允许多选文件 */
  multiple?: boolean
  /** 是否禁用 */
  disabled?: boolean
  /** 单文件最大字节数，非有限或非正值忽略 */
  maxSize?: number
  /** 单次选择数量上限，仅正整数生效；multiple 为 false 时固定为 1 */
  maxFiles?: number
  /** 隐藏文件输入框的表单字段名 */
  name?: string
  /** dropzone 形态主提示文案，默认 '点击或拖放文件到此处' */
  label?: string
  /** dropzone 形态辅助说明文案 */
  description?: string
  /** button 形态默认按钮文案，默认 '选择文件' */
  buttonLabel?: string
  /** overlay 形态拖入蒙层文案，默认 '释放以上传文件' */
  dragOverlayLabel?: string
  /** 无障碍名称（dropzone 根元素或默认 button 的 aria-label） */
  ariaLabel?: string
}
