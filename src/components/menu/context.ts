import type { InjectionKey } from 'vue'

export interface MenuContext {
  /** 菜单列表浮层展开或收起时通知父级 VfkMenu */
  notifyOpenChange: (open: boolean, event: Event) => void
  /** 根菜单列表展开状态同步（不混入嵌套子菜单状态） */
  setRootListOpen: (open: boolean) => void
  /** 注册或注销根菜单列表元素，供 VfkMenu 判断展开状态 */
  registerRootList: (el: HTMLElement | null) => void
}

export interface MenuListContext {
  /** 菜单项被选中或触发时通知父级 VfkMenuList */
  notifySelect: (value: string | undefined, event: Event) => void
}

/** VfkMenu 向 VfkMenuList 同步浮层开关事件的注入键 */
export const MENU_CONTEXT_KEY: InjectionKey<MenuContext> = Symbol('vfk-menu-context')

/** VfkMenuList 收集子级 VfkMenuItem 触发事件的注入键 */
export const MENU_LIST_CONTEXT_KEY: InjectionKey<MenuListContext> = Symbol('vfk-menu-list-context')
