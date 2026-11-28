/** 头像固定命名色，对齐官方 AvatarNamedColor */
export type AvatarNamedColor =
  | 'dark-red'
  | 'cranberry'
  | 'red'
  | 'pumpkin'
  | 'peach'
  | 'marigold'
  | 'gold'
  | 'brass'
  | 'brown'
  | 'forest'
  | 'seafoam'
  | 'dark-green'
  | 'light-teal'
  | 'teal'
  | 'steel'
  | 'blue'
  | 'royal-blue'
  | 'cornflower'
  | 'navy'
  | 'lavender'
  | 'purple'
  | 'grape'
  | 'lilac'
  | 'pink'
  | 'magenta'
  | 'plum'
  | 'beige'
  | 'mink'
  | 'platinum'
  | 'anchor'

/** 头像配色，colorful 时按名字哈希取色 */
export type AvatarColor = 'neutral' | 'brand' | 'colorful' | AvatarNamedColor

/** 头像尺寸档位，对齐官方 AvatarSize */
export type AvatarSize = 16 | 20 | 24 | 28 | 32 | 36 | 40 | 48 | 56 | 64 | 72 | 96 | 120 | 128

/** 在线状态，对齐官方 fluent-avatar active */
export type AvatarActive = 'active' | 'inactive'

/** 头像形状，对齐官方 fluent-avatar shape */
export type AvatarShape = 'circular' | 'square'

/** 在线状态的描边外观，对齐官方 fluent-avatar appearance */
export type AvatarAppearance = 'ring' | 'shadow' | 'ring-shadow'

export interface VfkAvatarProps {
  /** 姓名，官方按规则截取首字母生成字母头像 */
  name?: string
  /** 自定义首字母，优先于 name 的自动生成 */
  initials?: string
  /** 图片地址，传入默认插槽内容时以插槽为准 */
  src?: string
  /** 图片替代文字，默认取 name */
  alt?: string
  /** 尺寸档位，默认沿用官方 32 */
  size?: AvatarSize
  /** 配色 */
  color?: AvatarColor
  /** 配合 color="colorful" 固定具体配色 */
  colorId?: AvatarNamedColor
  /** 在线状态 */
  active?: AvatarActive
  /** 形状 */
  shape?: AvatarShape
  /** 在线状态的描边外观 */
  appearance?: AvatarAppearance
}
