<script setup lang="ts" generic="T extends object">
import {
  computed,
  getCurrentInstance,
  normalizeClass,
  normalizeStyle,
  ref,
  watch,
  type StyleValue,
} from 'vue'
import type {
  TableAttrs,
  TableCellContext,
  TableCellEventPayload,
  TableColumn,
  TableKey,
  TableRowContext,
  TableRowEventPayload,
  TableSort,
  TableSortDirection,
  VfkTableProps,
} from './types'

const props = withDefaults(defineProps<VfkTableProps<T>>(), {
  rowKey: undefined,
  size: 'medium',
  sort: undefined,
  defaultSort: undefined,
  clearableSort: false,
  defaultSortDirection: 'ascending',
  manualSort: false,
  sortComparator: undefined,
  selectedKeys: undefined,
  selectedAppearance: 'neutral',
  stickyHeader: false,
  maxHeight: undefined,
  emptyText: '暂无数据',
  ariaLabel: undefined,
  caption: undefined,
  rowClass: undefined,
  rowAttrs: undefined,
})

const emit = defineEmits<{
  'update:sort': [sort: TableSort | undefined]
  'sort-change': [sort: TableSort | undefined, event: Event]
  'row-click': [payload: TableRowEventPayload<T>]
  'cell-click': [payload: TableCellEventPayload<T>]
  'cell-dblclick': [payload: TableCellEventPayload<T>]
}>()

defineSlots<{
  /** 空数据内容 */
  empty?: (props: { columns: TableColumn<T>[] }) => unknown
  /** 底部汇总区内容，渲染在 `<tfoot>` 内 */
  footer?: (props: { columns: TableColumn<T>[] }) => unknown
  /** 单元格内容，插槽名由列 key 决定（`cell-<key>`） */
  [key: `cell-${string}`]: ((props: TableCellContext<T>) => unknown) | undefined
  /** 表头内容，插槽名由列 key 决定（`header-<key>`） */
  [key: `header-${string}`]: ((props: { column: TableColumn<T> }) => unknown) | undefined
}>()

const SORT_ICON_PATHS: Record<TableSortDirection, string> = {
  ascending: 'M6 1.5 9.5 5H7v5.5H5V5H2.5L6 1.5Z',
  descending: 'M6 10.5 2.5 7H5V1.5h2V7h2.5L6 10.5Z',
}

const ROW_RESERVED_ATTRS = new Set(['class', 'style', 'data-selected'])
const CELL_RESERVED_ATTRS = new Set(['class', 'style', 'title', 'scope'])

interface RenderedCell {
  ctx: TableCellContext<T>
  sticky: boolean
  rowHeader: boolean
  className: string
  attrClass: string
  style: StyleValue
  attrStyle: StyleValue | undefined
  title: string | undefined
  restAttrs: TableAttrs
}

interface RenderedRow {
  ctx: TableRowContext<T>
  className: string
  attrClass: string
  attrStyle: StyleValue | undefined
  restAttrs: TableAttrs
  cells: RenderedCell[]
}

const instance = getCurrentInstance()
const el = ref<HTMLDivElement | null>(null)
const tableEl = ref<HTMLTableElement | null>(null)
const internalSort = ref<TableSort | undefined>(props.defaultSort)

function isSortControlled(): boolean {
  if (props.sort !== undefined) {
    return true
  }
  const vnodeProps = instance?.vnode.props
  return vnodeProps != null && 'sort' in vnodeProps
}

/** 传入 sort 时以父级为准，否则使用内部记录的排序状态 */
const currentSort = computed(() => {
  const controlledSort = props.sort
  return isSortControlled() ? controlledSort : internalSort.value
})

const columnByKey = computed(
  () => new Map(props.columns.map((column) => [column.key, column])),
)
const selectedKeySet = computed(() => new Set(props.selectedKeys ?? []))

/** 受控 sort 从有值重置为 undefined 时清空内部状态，避免回退到旧的内部排序 */
watch(
  () => props.sort,
  (next, previous) => {
    if (next === undefined && previous !== undefined) {
      internalSort.value = undefined
    }
  },
)

const sortedItems = computed(() => {
  const sort = currentSort.value
  if (!sort || props.manualSort) {
    return props.items
  }
  const column = columnByKey.value.get(sort.column)
  if (!column?.sortable) {
    return props.items
  }

  const compare = props.sortComparator ?? defaultComparator
  const factor = sort.direction === 'ascending' ? 1 : -1
  return [...props.items].sort((left, right) => factor * compare(left, right, column))
})

function getCellValue(item: T, key: string): unknown {
  return Reflect.get(item, key)
}

function formatCellText(ctx: TableCellContext<T>): string {
  if (ctx.column.formatter) {
    return ctx.column.formatter(ctx.value, ctx.item, ctx.index)
  }
  return ctx.value == null ? '' : String(ctx.value)
}

function resolveRowKey(item: T, index: number): TableKey {
  if (typeof props.rowKey === 'function') {
    return props.rowKey(item, index)
  }
  if (typeof props.rowKey === 'string') {
    const value = getCellValue(item, props.rowKey)
    if (typeof value === 'string' || typeof value === 'number') {
      return value
    }
  }
  const id = getCellValue(item, 'id')
  if (typeof id === 'string' || typeof id === 'number') {
    return id
  }
  return index
}

function isStickyColumn(column: TableColumn<T>): boolean {
  return column.sticky === true || column.sticky === 'start'
}

/** 剥离由组件统一合并或保护的保留属性，避免覆盖内部关键绑定 */
function splitAttrs(
  source: TableAttrs | undefined,
  excluded: ReadonlySet<string>,
): {
  className: string
  style: StyleValue | undefined
  rest: TableAttrs
} {
  if (!source) {
    return { className: '', style: undefined, rest: {} }
  }
  const rest: TableAttrs = {}
  for (const [key, value] of Object.entries(source)) {
    if (!excluded.has(key)) {
      rest[key] = value
    }
  }
  return {
    className: normalizeClass(source.class),
    style: normalizeStyle(source.style),
    rest,
  }
}

/** 空值、NaN 与无效日期统一按缺失值处理，避免比较结果出现 NaN 破坏排序 */
function isMissingValue(value: unknown): boolean {
  if (value == null) {
    return true
  }
  if (typeof value === 'number' && Number.isNaN(value)) {
    return true
  }
  if (value instanceof Date && Number.isNaN(value.getTime())) {
    return true
  }
  return false
}

function defaultComparator(left: T, right: T, column: TableColumn<T>): number {
  const leftValue = getCellValue(left, column.key)
  const rightValue = getCellValue(right, column.key)
  const leftMissing = isMissingValue(leftValue)
  const rightMissing = isMissingValue(rightValue)
  if (leftMissing && rightMissing) {
    return 0
  }
  if (leftMissing) {
    return -1
  }
  if (rightMissing) {
    return 1
  }
  if (typeof leftValue === 'number' && typeof rightValue === 'number') {
    return leftValue - rightValue
  }
  if (leftValue instanceof Date && rightValue instanceof Date) {
    return leftValue.getTime() - rightValue.getTime()
  }
  return String(leftValue).localeCompare(String(rightValue), undefined, {
    numeric: true,
    sensitivity: 'base',
  })
}

function getAriaSort(column: TableColumn<T>): TableSortDirection | 'none' | undefined {
  if (!column.sortable) {
    return undefined
  }
  const sort = currentSort.value
  if (sort?.column === column.key) {
    return sort.direction
  }
  return 'none'
}

function getSortIconPath(column: TableColumn<T>): string | undefined {
  const sort = currentSort.value
  if (sort?.column !== column.key) {
    return undefined
  }
  return SORT_ICON_PATHS[sort.direction]
}

function toggleSort(column: TableColumn<T>, event: MouseEvent) {
  if (!column.sortable) {
    return
  }
  const firstDir = props.defaultSortDirection
  const secondDir: TableSortDirection = firstDir === 'ascending' ? 'descending' : 'ascending'
  const active = currentSort.value
  let next: TableSort | undefined
  if (active?.column !== column.key) {
    next = { column: column.key, direction: firstDir }
  } else if (active.direction === firstDir) {
    next = { column: column.key, direction: secondDir }
  } else {
    next = props.clearableSort ? undefined : { column: column.key, direction: firstDir }
  }
  if (!isSortControlled()) {
    internalSort.value = next
  }
  emit('update:sort', next)
  emit('sort-change', next, event)
}

function columnStyle(column: TableColumn<T>) {
  return {
    textAlign: column.align ?? 'start',
    minWidth: column.minWidth,
  }
}

function sortButtonStyle(column: TableColumn<T>) {
  const align = column.align ?? 'start'
  return {
    justifyContent: align === 'center' ? 'center' : align === 'end' ? 'flex-end' : 'flex-start',
  }
}

function selectedRowClass(selected: boolean) {
  return {
    'vfk-table__row--selected': selected,
    'vfk-table__row--brand': selected && props.selectedAppearance === 'brand',
    'vfk-table__row--neutral': selected && props.selectedAppearance === 'neutral',
  }
}

const headerCells = computed(() =>
  props.columns.map((column) => ({
    column,
    sticky: isStickyColumn(column),
    className: normalizeClass(
      typeof column.headerClass === 'function' ? column.headerClass(column) : column.headerClass,
    ),
    title:
      typeof column.headerTitle === 'function' ? column.headerTitle(column) : column.headerTitle,
    style: columnStyle(column),
    ariaSort: getAriaSort(column),
    sortIconPath: getSortIconPath(column),
  })),
)

const rows = computed<RenderedRow[]>(() =>
  sortedItems.value.map((item, index) => {
    const key = resolveRowKey(item, index)
    const rowCtx: TableRowContext<T> = {
      item,
      index,
      key,
      selected: selectedKeySet.value.has(key),
    }
    const rawRowAttrs = typeof props.rowAttrs === 'function' ? props.rowAttrs(rowCtx) : props.rowAttrs
    const splitRowAttrs = splitAttrs(rawRowAttrs, ROW_RESERVED_ATTRS)
    const resolvedRowClass = normalizeClass(
      typeof props.rowClass === 'function' ? props.rowClass(rowCtx) : props.rowClass,
    )

    const cells: RenderedCell[] = props.columns.map((column) => {
      const cellCtx: TableCellContext<T> = {
        item,
        index,
        column,
        value: getCellValue(item, column.key),
      }
      const rawCellAttrs =
        typeof column.cellAttrs === 'function' ? column.cellAttrs(cellCtx) : column.cellAttrs
      const splitCellAttrs = splitAttrs(rawCellAttrs, CELL_RESERVED_ATTRS)
      const attrTitle = typeof rawCellAttrs?.title === 'string' ? rawCellAttrs.title : undefined
      const explicitTitle =
        typeof column.cellTitle === 'function' ? column.cellTitle(cellCtx) : column.cellTitle
      const resolvedCellClass = normalizeClass(
        typeof column.cellClass === 'function' ? column.cellClass(cellCtx) : column.cellClass,
      )

      return {
        ctx: cellCtx,
        sticky: isStickyColumn(column),
        rowHeader: Boolean(column.rowHeader),
        className: resolvedCellClass,
        attrClass: splitCellAttrs.className,
        style: columnStyle(column),
        attrStyle: splitCellAttrs.style,
        title: explicitTitle ?? attrTitle,
        restAttrs: splitCellAttrs.rest,
      }
    })

    return {
      ctx: rowCtx,
      className: resolvedRowClass,
      attrClass: splitRowAttrs.className,
      attrStyle: splitRowAttrs.style,
      restAttrs: splitRowAttrs.rest,
      cells,
    }
  }),
)

function handleRowClick(ctx: TableRowContext<T>, event: MouseEvent) {
  emit('row-click', { ...ctx, event })
}

function handleCellClick(ctx: TableCellContext<T>, event: MouseEvent) {
  emit('cell-click', { ...ctx, event })
}

function handleCellDblclick(ctx: TableCellContext<T>, event: MouseEvent) {
  emit('cell-dblclick', { ...ctx, event })
}

defineExpose({
  el,
  table: tableEl,
})
</script>

<template>
  <div ref="el" class="vfk-table-scroll" :style="{ maxHeight }">
    <table
      ref="tableEl"
      class="vfk-table"
      :class="[`vfk-table--${size}`, { 'vfk-table--sticky': stickyHeader }]"
      :aria-label="ariaLabel"
    >
      <caption v-if="caption" class="vfk-table__caption">
        {{ caption }}
      </caption>
      <colgroup>
        <col v-for="column in columns" :key="column.key" :style="{ width: column.width }" />
      </colgroup>
      <thead>
        <tr>
          <th
            v-for="header in headerCells"
            :key="header.column.key"
            scope="col"
            class="vfk-table__header-cell"
            :class="[
              {
                'vfk-table__header-cell--sortable': header.column.sortable,
                'vfk-table__cell--sticky': header.sticky,
              },
              header.className,
            ]"
            :style="header.style"
            :title="header.title"
            :aria-sort="header.ariaSort"
          >
            <button
              v-if="header.column.sortable"
              type="button"
              class="vfk-table__sort"
              :style="sortButtonStyle(header.column)"
              @click="toggleSort(header.column, $event)"
            >
              <span class="vfk-table__sort-label">
                <slot :name="`header-${header.column.key}`" :column="header.column">
                  {{ header.column.title }}
                </slot>
              </span>
              <svg
                v-if="header.sortIconPath"
                class="vfk-table__sort-icon"
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="currentColor"
                aria-hidden="true"
              >
                <path :d="header.sortIconPath" />
              </svg>
            </button>
            <slot v-else :name="`header-${header.column.key}`" :column="header.column">
              {{ header.column.title }}
            </slot>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="row.ctx.key"
          v-bind="row.restAttrs"
          class="vfk-table__row"
          :class="[selectedRowClass(row.ctx.selected), row.className, row.attrClass]"
          :style="row.attrStyle"
          :data-selected="row.ctx.selected ? 'true' : undefined"
          @click="handleRowClick(row.ctx, $event)"
        >
          <component
            :is="cell.rowHeader ? 'th' : 'td'"
            v-for="cell in row.cells"
            :key="cell.ctx.column.key"
            v-bind="cell.restAttrs"
            :scope="cell.rowHeader ? 'row' : undefined"
            class="vfk-table__cell"
            :class="[
              {
                'vfk-table__cell--row-header': cell.rowHeader,
                'vfk-table__cell--sticky': cell.sticky,
              },
              cell.className,
              cell.attrClass,
            ]"
            :style="[cell.style, cell.attrStyle]"
            :title="cell.title"
            @click="handleCellClick(cell.ctx, $event)"
            @dblclick="handleCellDblclick(cell.ctx, $event)"
          >
            <slot
              :name="`cell-${cell.ctx.column.key}`"
              :item="cell.ctx.item"
              :index="cell.ctx.index"
              :column="cell.ctx.column"
              :value="cell.ctx.value"
            >
              {{ formatCellText(cell.ctx) }}
            </slot>
          </component>
        </tr>
        <tr v-if="!rows.length" class="vfk-table__empty-row">
          <td class="vfk-table__empty-cell" :colspan="Math.max(1, columns.length)">
            <slot name="empty" :columns="columns">{{ emptyText }}</slot>
          </td>
        </tr>
      </tbody>
      <tfoot v-if="$slots.footer" class="vfk-table__footer">
        <slot name="footer" :columns="columns" />
      </tfoot>
    </table>
  </div>
</template>
