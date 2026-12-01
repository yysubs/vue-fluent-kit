import type { ComputedRef, InjectionKey } from 'vue'
import type { SkeletonAnimation, SkeletonAppearance } from './types'

export interface SkeletonContextValue {
  /** 父级骨架屏的动画 */
  animation: ComputedRef<SkeletonAnimation>
  /** 父级骨架屏的外观 */
  appearance: ComputedRef<SkeletonAppearance>
}

export const SKELETON_CONTEXT_KEY: InjectionKey<SkeletonContextValue> = Symbol('vfk-skeleton')
