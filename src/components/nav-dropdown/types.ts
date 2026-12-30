import type { StyleValue } from 'vue'
import type { PopoverPlacement, PopoverSurfaceClass } from '../popover/types'

export interface VfkNavDropdownProps {
  /** 打开状态，用于 v-model 双向绑定；不传时为非受控 */
  modelValue?: boolean
  /** 默认触发器文案 */
  label?: string
  /** 传入后默认触发器渲染为原生 <a> 链接；未传时渲染为 <button> */
  href?: string
  /** 触发器链接的打开目标 */
  target?: string
  /** 触发器链接的 rel 属性，target="_blank" 且未传时默认为 noopener noreferrer */
  rel?: string
  /** 是否标记为当前激活路由（设置 aria-current="page"） */
  active?: boolean
  /** 是否禁用；展开期间转为禁用会自动收起 */
  disabled?: boolean
  /** 下拉面板方位，默认 bottom-start */
  placement?: PopoverPlacement
  /** 面板与触发器的间距（px），默认 4 */
  offset?: number
  /** 悬停移出后延迟关闭时间（ms），默认 160 */
  hoverCloseDelay?: number
  /** 触屏端首次点击可跳转链接是否先展开菜单而非直接跳转，默认 true */
  touchFirstTapOpens?: boolean
  /** 点击菜单内可用项后是否自动收起面板，默认 true */
  closeOnSelect?: boolean
  /** 是否将下拉面板挂载至 body，默认 false */
  teleport?: boolean
  /** 附加到下拉面板表面的类名 */
  surfaceClass?: PopoverSurfaceClass
  /** 附加到下拉面板表面的样式 */
  surfaceStyle?: StyleValue
  /** 下拉区域的无障碍名称，未传时回退 label */
  ariaLabel?: string
}

export interface VfkNavDropdownItemProps {
  /** 传入后渲染为原生 <a> 链接；未传时渲染为 <button> */
  href?: string
  /** 链接打开目标 */
  target?: string
  /** 链接 rel 属性，target="_blank" 且未传时默认为 noopener noreferrer */
  rel?: string
  /** 是否标记为当前激活路由（设置 aria-current="page"） */
  active?: boolean
  /** 是否禁用 */
  disabled?: boolean
  /** 主文案下方的简短说明 */
  description?: string
}
