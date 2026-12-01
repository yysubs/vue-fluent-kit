/** 动画：wave 扫光 / pulse 透明度脉冲 */
export type SkeletonAnimation = 'wave' | 'pulse'

/** 外观：opaque 实色 / translucent 半透明 */
export type SkeletonAppearance = 'opaque' | 'translucent'

/** 占位块形状：rectangle 通栏矩形 / circle 圆形 / square 正方形 */
export type SkeletonShape = 'rectangle' | 'circle' | 'square'

/** 占位块尺寸（px），高度取该值，circle 与 square 同时作为宽高 */
export type SkeletonSize =
  | 8
  | 12
  | 14
  | 16
  | 20
  | 22
  | 24
  | 28
  | 32
  | 36
  | 40
  | 48
  | 52
  | 56
  | 64
  | 72
  | 92
  | 96
  | 120
  | 128

export interface VfkSkeletonProps {
  /** 动画，默认 wave */
  animation?: SkeletonAnimation
  /** 外观，默认 opaque */
  appearance?: SkeletonAppearance
  /** 读屏播报文案，默认「正在加载」；传空字符串则不渲染隐藏文案 */
  label?: string
}

export interface VfkSkeletonItemProps {
  /** 形状，默认 rectangle */
  shape?: SkeletonShape
  /** 尺寸，默认 16 */
  size?: SkeletonSize
  /** 动画，不传时继承父级 VfkSkeleton，独立使用时默认 wave */
  animation?: SkeletonAnimation
  /** 外观，不传时继承父级 VfkSkeleton，独立使用时默认 opaque */
  appearance?: SkeletonAppearance
}
