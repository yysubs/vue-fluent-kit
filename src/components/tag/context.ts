import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type {
  TagAppearance,
  TagGroupVariant,
  TagSelectedStyle,
  TagShape,
  TagSize,
} from './types'

export interface TagGroupContext {
  multiple: ComputedRef<boolean>
  variant: ComputedRef<TagGroupVariant>
  appearance: ComputedRef<TagAppearance | undefined>
  selectedStyle: ComputedRef<TagSelectedStyle>
  size: ComputedRef<TagSize>
  shape: ComputedRef<TagShape>
  disabled: ComputedRef<boolean>
  tabStopValue: Ref<string | undefined>
  isSelected: (value: string) => boolean
  toggleValue: (value: string, event: Event) => void
}

export const TAG_GROUP_CONTEXT_KEY: InjectionKey<TagGroupContext> = Symbol('vfk-tag-group')
