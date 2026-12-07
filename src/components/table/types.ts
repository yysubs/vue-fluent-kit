/** 行键类型 */
export type TableKey = string | number

/** 表格尺寸：medium 行高 44px、small 34px、extra-small 24px */
export type TableSize = 'medium' | 'small' | 'extra-small'

/** 列内容对齐方式 */
export type TableAlign = 'start' | 'center' | 'end'

/** 排序方向 */
export type TableSortDirection = 'ascending' | 'descending'

/** 当前排序状态 */
export interface TableSort {
  /** 排序列的 key */
  column: string
  /** 排序方向 */
  direction: TableSortDirection
}

/** 选中行的背景外观 */
export type TableSelectedAppearance = 'neutral' | 'brand'

/** 表格列定义 */
export interface TableColumn<T extends object = Record<string, unknown>> {
  /** 取值字段，同时决定单元格插槽名 `cell-<key>` */
  key: string
  /** 列头文案 */
  title: string
  /** 列宽，如 `'160px'` 或 `'20%'` */
  width?: string
  /** 列最小宽度 */
  minWidth?: string
  /** 列内容对齐方式，默认 `start` */
  align?: TableAlign
  /** 是否可排序 */
  sortable?: boolean
  /** 单元格默认文本格式化；返回空字符串表示不展示 */
  formatter?(value: unknown, item: T, index: number): string
}

export interface VfkTableProps<T extends object = Record<string, unknown>> {
  /** 列定义 */
  columns: TableColumn<T>[]
  /** 行数据 */
  items: T[]
  /** 行唯一键：字段名或取值函数；缺省依次尝试字段 `id` 与行索引 */
  rowKey?: string | ((item: T, index: number) => TableKey)
  /** 表格尺寸，默认 medium */
  size?: TableSize
  /** 受控排序状态，传入后由父级维护 */
  sort?: TableSort
  /** 非受控初始排序状态 */
  defaultSort?: TableSort
  /** 为 true 时只更新排序状态与事件，不改动 items 顺序 */
  manualSort?: boolean
  /** 自定义排序比较函数 */
  sortComparator?(a: T, b: T, column: TableColumn<T>): number
  /** 以视觉选中态展示的行键；当前版本不提供选择控件与键盘导航 */
  selectedKeys?: TableKey[]
  /** 选中行外观，默认 neutral */
  selectedAppearance?: TableSelectedAppearance
  /** 表头是否吸顶；需要同时通过 maxHeight 约束根滚动容器高度 */
  stickyHeader?: boolean
  /** 根滚动容器的最大高度，配合 stickyHeader 使用，如 `'320px'` */
  maxHeight?: string
  /** 空数据文案 */
  emptyText?: string
  /** 表格无障碍名称 */
  ariaLabel?: string
  /** 表格标题，输出为可见的 caption */
  caption?: string
}
