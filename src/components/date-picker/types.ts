import type { InputAppearance, InputSize } from '../input/types'

/** 每周起始日：0 表示周日，1 表示周一 */
export type DatePickerFirstDayOfWeek = 0 | 1

/** 星期标签元组，固定按周日到周六顺序排列 */
export type DatePickerWeekdayLabels = readonly [string, string, string, string, string, string, string]

export interface VfkDatePickerProps {
  /** 选中日期，标准 'YYYY-MM-DD' 字符串或 ''，用于 v-model 双向绑定；不传时为非受控 */
  modelValue?: string
  /** 最小可选日期，标准 'YYYY-MM-DD' 字符串 */
  min?: string
  /** 最大可选日期，标准 'YYYY-MM-DD' 字符串 */
  max?: string
  /** 输入框视觉外观 */
  appearance?: InputAppearance
  /** 控件尺寸 */
  size?: InputSize
  /** 占位提示文字 */
  placeholder?: string
  /** 是否禁用 */
  disabled?: boolean
  /** 是否只读 */
  readonly?: boolean
  /** 是否必填 */
  required?: boolean
  /** 是否处于校验错误状态 */
  invalid?: boolean
  /** 是否显示清除按钮 */
  clearable?: boolean
  /** 每周起始日，0 为周日、1 为周一，默认 1 */
  firstDayOfWeek?: DatePickerFirstDayOfWeek
  /** 表单字段名 */
  name?: string
  /** 日历触发按钮的无障碍名称，默认 '打开日历' */
  openCalendarLabel?: string
  /** 清除按钮的无障碍名称，默认 '清除日期' */
  clearLabel?: string
  /** 「今天」快捷按钮文案，默认 '今天' */
  todayLabel?: string
  /** 上个月按钮的无障碍名称，默认 '上个月' */
  prevMonthLabel?: string
  /** 下个月按钮的无障碍名称，默认 '下个月' */
  nextMonthLabel?: string
  /** 上一年按钮的无障碍名称，默认 '上一年' */
  prevYearLabel?: string
  /** 下一年按钮的无障碍名称，默认 '下一年' */
  nextYearLabel?: string
  /** 星期表头文案，按周日到周六索引排列，展示时按 firstDayOfWeek 旋转 */
  weekdayLabels?: DatePickerWeekdayLabels
  /** 年月标题格式化函数 */
  formatMonthTitle?: (year: number, month: number) => string
}
