/** 填充方式，对齐官方 fluent-image fit */
export type ImageFit = 'none' | 'center' | 'contain' | 'cover'

/** 形状，对齐官方 fluent-image shape */
export type ImageShape = 'circular' | 'rounded' | 'square'

export interface VfkImageProps {
  /** 图片填充方式，需要同时给宿主指定宽高 */
  fit?: ImageFit
  /** 形状，不传为直角 */
  shape?: ImageShape
  /** 是否占满一行并让图片宽度跟随容器 */
  block?: boolean
  /** 是否显示边框 */
  bordered?: boolean
  /** 是否显示阴影 */
  shadow?: boolean
}
