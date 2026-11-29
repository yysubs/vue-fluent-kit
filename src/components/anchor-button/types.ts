/** 链接打开位置，对齐官方 fluent-anchor-button target */
export type AnchorButtonTarget = '_self' | '_blank' | '_parent' | '_top'

/** 引用来源策略，对齐原生 <a> referrerpolicy */
export type AnchorButtonReferrerPolicy = ReferrerPolicy

export interface VfkAnchorButtonProps {
  /** 链接地址，不传时不跳转 */
  href?: string
  /** 打开位置 */
  target?: AnchorButtonTarget
  /** 链接与目标页的关系 */
  rel?: string
  /** 下载文件名 */
  download?: string
  /** 目标资源语言 */
  hreflang?: string
  /** 目标资源 MIME 类型 */
  type?: string
  /** 点击时通知的地址 */
  ping?: string
  /** 引用来源策略 */
  referrerpolicy?: AnchorButtonReferrerPolicy
  /** 按钮外观 */
  appearance?: 'secondary' | 'primary' | 'outline' | 'subtle' | 'transparent'
  /** 按钮形状 */
  shape?: 'rounded' | 'circular' | 'square'
  /** 按钮尺寸 */
  size?: 'small' | 'medium' | 'large'
  /** 仅图标模式，不传时根据插槽自动判断 */
  iconOnly?: boolean
}
