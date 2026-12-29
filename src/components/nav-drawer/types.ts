import type { DrawerPosition, DrawerSize, DrawerType } from '../drawer/types'

export interface VfkNavDrawerProps {
  /** 当前选中导航项的值，用于 v-model 双向绑定 */
  modelValue?: string
  /** 头部标题文案，未传 #header 插槽时生效 */
  title?: string
  /** 抽屉呈现类型，默认 inline */
  type?: DrawerType
  /** 打开状态，支持 v-model:open；未传时 inline 默认展开，modal / non-modal 默认关闭 */
  open?: boolean
  /** 滑出位置，默认 start */
  position?: DrawerPosition
  /** 预设宽度，转发至 VfkDrawer */
  size?: DrawerSize
  /** 自定义宽度，position 非 top 时默认 260px，position 为 top 时默认铺满宽度 */
  width?: string
  /** 顶部抽屉自定义高度，映射到 --vfk-drawer-height */
  height?: string
  /** 顶部抽屉最大高度，映射到 --vfk-drawer-max-height */
  maxHeight?: string
  /** 顶部抽屉距视口顶部的偏移量，映射到 --vfk-drawer-top-offset */
  topOffset?: string
  /** 导航区无障碍名称 */
  ariaLabel?: string
}

export interface VfkNavItemProps {
  /** 导航项唯一标识，与 VfkNavDrawer 的 modelValue 对应 */
  value: string
  /** 导航项文案，未传默认插槽时生效 */
  label?: string
  /** 是否参与选中；设为 false 时点击仅切换展开收起 */
  selectable?: boolean
  /** 是否展开子级导航项，传入后由父级受控 */
  expanded?: boolean
}
