/** 链接打开位置，对齐官方 fluent-link target */
export type LinkTarget = '_self' | '_blank' | '_parent' | '_top'

/** 链接外观，对齐官方 fluent-link appearance */
export type LinkAppearance = 'subtle'

/** 引用来源策略，对齐原生 <a> referrerpolicy */
export type LinkReferrerPolicy = ReferrerPolicy

export interface VfkLinkProps {
  /** 链接地址 */
  href?: string
  /** 打开位置 */
  target?: LinkTarget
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
  referrerpolicy?: LinkReferrerPolicy
  /** 视觉外观 */
  appearance?: LinkAppearance
  /** 行内链接模式，跟随正文排版 */
  inline?: boolean
}
