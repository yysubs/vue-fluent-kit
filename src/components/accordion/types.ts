/** 展开模式，对齐官方 fluent-accordion expand-mode */
export type AccordionExpandMode = 'single' | 'multi'

/** v-model 值：single 模式为展开项的 value，multi 模式为展开项 value 数组 */
export type AccordionModelValue = string | string[]

/** 标题字号，对齐官方 fluent-accordion-item size */
export type AccordionItemSize = 'small' | 'medium' | 'large' | 'extra-large'

/** 展开箭头位置，对齐官方 fluent-accordion-item marker-position */
export type AccordionItemMarkerPosition = 'start' | 'end'

/** 标题层级，对应 aria-level */
export type AccordionHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

export interface VfkAccordionProps {
  /** 展开项的 value，用于 v-model 双向绑定；不传时各项按自身 expanded 展开 */
  modelValue?: AccordionModelValue
  /** 展开模式，single 同一时间只展开一项 */
  expandMode?: AccordionExpandMode
}

export interface VfkAccordionItemProps {
  /** 唯一标识，与 VfkAccordion 的 v-model 对应 */
  value: string
  /** 标题文案，未传 heading 插槽时生效 */
  heading?: string
  /** 展开状态，只在 VfkAccordion 未传 modelValue 时生效 */
  expanded?: boolean
  /** 是否禁用当前项 */
  disabled?: boolean
  /** 标题的 aria-level */
  headingLevel?: AccordionHeadingLevel
  /** 标题字号，不传等同 medium */
  size?: AccordionItemSize
  /** 展开箭头位置，不传等同 start */
  markerPosition?: AccordionItemMarkerPosition
  /** 撑满父级宽度 */
  block?: boolean
}
