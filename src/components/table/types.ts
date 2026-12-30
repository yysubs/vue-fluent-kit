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

/** 表格节点动态类名值 */
export type TableClassValue =
  | string
  | Record<string, boolean>
  | Array<string | Record<string, boolean> | null | undefined>
  | null
  | undefined

/** 转发到行或单元格元素的附加属性 */
export type TableAttrs = Record<string, unknown>

/** 与方法签名保持一致的双变回调类型，确保 `TableColumn<T>` 兼容泛型回退为 `object` 的测试与调用场景 */
type TableCallback<Arg, Result> = {
  invoke(arg: Arg): Result
}['invoke']

/** 单元格渲染与事件回调上下文 */
export interface TableCellContext<T extends object = Record<string, unknown>> {
  /** 当前行数据 */
  item: T
  /** 当前行在展示顺序中的索引 */
  index: number
  /** 当前列定义 */
  column: TableColumn<T>
  /** 当前单元格原始值 */
  value: unknown
}

/** 行渲染与事件回调上下文 */
export interface TableRowContext<T extends object = Record<string, unknown>> {
  /** 当前行数据 */
  item: T
  /** 当前行在展示顺序中的索引 */
  index: number
  /** 当前行唯一键 */
  key: TableKey
  /** 当前行是否处于选中态 */
  selected: boolean
}

/** 单元格鼠标事件载荷 */
export interface TableCellEventPayload<T extends object = Record<string, unknown>>
  extends TableCellContext<T> {
  /** 原生鼠标事件对象 */
  event: MouseEvent
}

/** 行鼠标事件载荷 */
export interface TableRowEventPayload<T extends object = Record<string, unknown>>
  extends TableRowContext<T> {
  /** 原生鼠标事件对象 */
  event: MouseEvent
}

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
  /** 是否冻结左侧列 */
  sticky?: boolean | 'start'
  /** 表体中是否以 `<th scope="row">` 渲染该列 */
  rowHeader?: boolean
  /** 表头附加类名，支持静态值或回调函数 */
  headerClass?: TableClassValue | TableCallback<TableColumn<T>, TableClassValue>
  /** 表头原生 title 属性，支持静态值或回调函数 */
  headerTitle?: string | TableCallback<TableColumn<T>, string | undefined>
  /** 单元格附加类名，支持静态值或回调函数 */
  cellClass?: TableClassValue | TableCallback<TableCellContext<T>, TableClassValue>
  /** 单元格原生 title 属性，支持静态值或回调函数 */
  cellTitle?: string | TableCallback<TableCellContext<T>, string | undefined>
  /** 单元格附加属性，支持静态对象或回调函数 */
  cellAttrs?: TableAttrs | TableCallback<TableCellContext<T>, TableAttrs | undefined>
  /** 单元格默认文本格式化；返回空字符串表示不展示 */
  formatter?(value: unknown, item: T, index: number): string
}

export interface VfkTableProps<T extends object = Record<string, unknown>> {
  /** 列定义 */
  columns: TableColumn<T>[]
  /** 行数据 */
  items: T[]
  /** 行唯一键：字段名或取值函数；未指定时依次尝试字段 `id` 与行索引 */
  rowKey?: string | ((item: T, index: number) => TableKey)
  /** 表格尺寸，默认 medium */
  size?: TableSize
  /** 受控排序状态，传入后由父级维护 */
  sort?: TableSort
  /** 非受控初始排序状态 */
  defaultSort?: TableSort
  /** 开启后点击可排序列可切回未排序态 `undefined` */
  clearableSort?: boolean
  /** 点击未排序列时的首个排序方向，默认 `'ascending'` */
  defaultSortDirection?: TableSortDirection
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
  /** 表体行附加类名，支持静态值或回调函数 */
  rowClass?: TableClassValue | TableCallback<TableRowContext<T>, TableClassValue>
  /** 表体行附加属性，支持静态对象或回调函数 */
  rowAttrs?: TableAttrs | TableCallback<TableRowContext<T>, TableAttrs | undefined>
}
