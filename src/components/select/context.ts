import type { ComputedRef, InjectionKey } from 'vue'
import type { SelectModelValue } from './types'

export interface SelectContext {
  /** 父级 VfkSelect 或 VfkCombobox 的受控选中值 */
  modelValue: ComputedRef<SelectModelValue | undefined>
  /** 父级 VfkSelect 是否处于多选模式 */
  multiple?: ComputedRef<boolean>
}

/** 用于 VfkSelect 向子级 VfkOption 同步选中状态的注入键 */
export const SELECT_CONTEXT_KEY: InjectionKey<SelectContext> = Symbol('vfk-select-context')
