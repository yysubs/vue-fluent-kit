/** 标签外观 */
export type TagAppearance = 'filled' | 'outline' | 'brand'

/** 标签尺寸：extra-small 20px、small 24px、medium 32px */
export type TagSize = 'extra-small' | 'small' | 'medium'

/** 标签形状 */
export type TagShape = 'rounded' | 'circular'

/** 标签选中态风格：实底填充或品牌浅底描边 */
export type TagSelectedStyle = 'filled' | 'tint-outline'

/** 标签组布局风格：筛选芯片或分段轨道 */
export type TagGroupVariant = 'chips' | 'segmented'

/** 标签组绑定值：单选为字符串，多选为字符串数组 */
export type TagGroupModelValue<TMultiple extends boolean = boolean> = [TMultiple] extends [true]
  ? string[]
  : [TMultiple] extends [false]
    ? string
    : string | string[]

export interface VfkTagProps {
  /** 标签外观 */
  appearance?: TagAppearance
  /** 标签尺寸 */
  size?: TagSize
  /** 标签形状 */
  shape?: TagShape
  /** 是否展示选中样式（仅视觉状态，不承载交互） */
  selected?: boolean
  /** 选中态视觉风格 */
  selectedStyle?: TagSelectedStyle
  /** 是否显示关闭按钮 */
  dismissible?: boolean
  /** 关闭按钮的无障碍名称，默认「关闭」 */
  dismissLabel?: string
  /** 是否禁用 */
  disabled?: boolean
}

export interface VfkInteractionTagProps {
  /** 在 VfkTagGroup 内用于组级选中标识 */
  value?: string
  /** 标签外观，位于组内未传时继承组设置 */
  appearance?: TagAppearance
  /** 标签尺寸，位于组内未传时继承组设置 */
  size?: TagSize
  /** 标签形状，位于组内未传时继承组设置 */
  shape?: TagShape
  /** 受控选中状态，用于 v-model:selected；不传时由组件内部记录切换结果 */
  selected?: boolean
  /** 选中态视觉风格，位于组内未传时继承组设置 */
  selectedStyle?: TagSelectedStyle
  /** 是否显示关闭按钮 */
  dismissible?: boolean
  /** 关闭按钮的无障碍名称，默认「关闭」 */
  dismissLabel?: string
  /** 是否禁用 */
  disabled?: boolean
}

export interface VfkTagGroupProps<TMultiple extends boolean = boolean> {
  /** 当前选中项的值，用于 v-model 双向绑定（单选为字符串，多选为字符串数组） */
  modelValue?: TagGroupModelValue<TMultiple>
  /** 是否开启多选模式 */
  multiple?: TMultiple
  /** 单选模式下是否允许再次点击当前选中项取消选择 */
  allowDeselect?: boolean
  /** 布局风格：筛选芯片或分段轨道 */
  variant?: TagGroupVariant
  /** 统一标签外观，可被子项覆盖 */
  appearance?: TagAppearance
  /** 统一选中态风格，可被子项覆盖 */
  selectedStyle?: TagSelectedStyle
  /** 统一标签尺寸，可被子项覆盖 */
  size?: TagSize
  /** 统一标签形状，可被子项覆盖 */
  shape?: TagShape
  /** 是否整组禁用 */
  disabled?: boolean
  /** 标签组无障碍名称 */
  ariaLabel?: string
}
