export interface VfkNavDrawerProps {
  /** 当前选中导航项的值，用于 v-model 双向绑定 */
  modelValue?: string
  /** 头部标题文案，未传 #header 插槽时生效 */
  title?: string
  /** 抽屉宽度，默认 260px */
  width?: string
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
