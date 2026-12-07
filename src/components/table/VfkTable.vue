<script setup lang="ts" generic="T extends object">
import { computed, ref, watch } from 'vue'
import type {
  TableColumn,
  TableKey,
  TableSort,
  TableSortDirection,
  VfkTableProps,
} from './types'

const props = withDefaults(defineProps<VfkTableProps<T>>(), {
  rowKey: undefined,
  size: 'medium',
  sort: undefined,
  defaultSort: undefined,
  manualSort: false,
  sortComparator: undefined,
  selectedKeys: undefined,
  selectedAppearance: 'neutral',
  stickyHeader: false,
  maxHeight: undefined,
  emptyText: '暂无数据',
  ariaLabel: undefined,
  caption: undefined,
})

const emit = defineEmits<{
  'update:sort': [sort: TableSort]
  'sort-change': [sort: TableSort, event: Event]
}>()

defineSlots<{
  /** 空数据内容 */
  empty?: (props: { columns: TableColumn<T>[] }) => unknown
  /** 单元格内容，插槽名由列 key 决定（`cell-<key>`） */
  [key: `cell-${string}`]:
    | ((props: {
        item: T
        index: number
        column: TableColumn<T>
        value: unknown
      }) => unknown)
    | undefined
  /** 表头内容，插槽名由列 key 决定（`header-<key>`） */
  [key: `header-${string}`]: ((props: { column: TableColumn<T> }) => unknown) | undefined
}>()

const SORT_ICON_PATHS: Record<TableSortDirection, string> = {
  ascending: 'M6 1.5 9.5 5H7v5.5H5V5H2.5L6 1.5Z',
  descending: 'M6 10.5 2.5 7H5V1.5h2V7h2.5L6 10.5Z',
}

const el = ref<HTMLDivElement | null>(null)
const tableEl = ref<HTMLTableElement | null>(null)
const internalSort = ref<TableSort | undefined>(props.defaultSort)

/** 传入 sort 时以父级为准，否则使用内部记录的排序状态 */
const currentSort = computed(() => props.sort ?? internalSort.value)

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
  if (!sort || props.manualSort) return props.items
  const column = columnByKey.value.get(sort.column)
  if (!column?.sortable) return props.items

  const compare = props.sortComparator ?? defaultComparator
  const factor = sort.direction === 'ascending' ? 1 : -1
  return [...props.items].sort((left, right) => factor * compare(left, right, column))
})

function getCellValue(item: T, key: string): unknown {
  return Reflect.get(item, key)
}

function getCellText(column: TableColumn<T>, item: T, index: number): string {
  const value = getCellValue(item, column.key)
  if (column.formatter) return column.formatter(value, item, index)
  return value == null ? '' : String(value)
}

function resolveRowKey(item: T, index: number): TableKey {
  if (typeof props.rowKey === 'function') return props.rowKey(item, index)
  if (typeof props.rowKey === 'string') {
    const value = getCellValue(item, props.rowKey)
    if (typeof value === 'string' || typeof value === 'number') return value
  }
  const id = getCellValue(item, 'id')
  if (typeof id === 'string' || typeof id === 'number') return id
  return index
}

/** 空值、NaN 与无效日期统一按缺失值处理，避免比较结果出现 NaN 破坏排序 */
function isMissingValue(value: unknown): boolean {
  if (value == null) return true
  if (typeof value === 'number' && Number.isNaN(value)) return true
  if (value instanceof Date && Number.isNaN(value.getTime())) return true
  return false
}

function defaultComparator(left: T, right: T, column: TableColumn<T>): number {
  const leftValue = getCellValue(left, column.key)
  const rightValue = getCellValue(right, column.key)
  const leftMissing = isMissingValue(leftValue)
  const rightMissing = isMissingValue(rightValue)
  if (leftMissing && rightMissing) return 0
  if (leftMissing) return -1
  if (rightMissing) return 1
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
  if (!column.sortable) return undefined
  const sort = currentSort.value
  if (sort?.column === column.key) return sort.direction
  return 'none'
}

function getSortIconPath(column: TableColumn<T>): string | undefined {
  const sort = currentSort.value
  if (sort?.column !== column.key) return undefined
  return SORT_ICON_PATHS[sort.direction]
}

function toggleSort(column: TableColumn<T>, event: MouseEvent) {
  if (!column.sortable) return
  const next: TableSort = {
    column: column.key,
    direction:
      currentSort.value?.column === column.key &&
      currentSort.value.direction === 'ascending'
        ? 'descending'
        : 'ascending',
  }
  if (props.sort === undefined) {
    internalSort.value = next
  }
  emit('update:sort', next)
  emit('sort-change', next, event)
}

const rows = computed(() =>
  sortedItems.value.map((item, index) => {
    const key = resolveRowKey(item, index)
    return { item, index, key, selected: selectedKeySet.value.has(key) }
  }),
)

function rowClass(selected: boolean) {
  return {
    'vfk-table__row--selected': selected,
    'vfk-table__row--brand': selected && props.selectedAppearance === 'brand',
    'vfk-table__row--neutral': selected && props.selectedAppearance === 'neutral',
  }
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
            v-for="column in columns"
            :key="column.key"
            scope="col"
            class="vfk-table__header-cell"
            :class="{ 'vfk-table__header-cell--sortable': column.sortable }"
            :style="columnStyle(column)"
            :aria-sort="getAriaSort(column)"
          >
            <button
              v-if="column.sortable"
              type="button"
              class="vfk-table__sort"
              :style="sortButtonStyle(column)"
              @click="toggleSort(column, $event)"
            >
              <span class="vfk-table__sort-label">
                <slot :name="`header-${column.key}`" :column="column">{{ column.title }}</slot>
              </span>
              <svg
                v-if="getSortIconPath(column)"
                class="vfk-table__sort-icon"
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="currentColor"
                aria-hidden="true"
              >
                <path :d="getSortIconPath(column)" />
              </svg>
            </button>
            <slot v-else :name="`header-${column.key}`" :column="column">{{ column.title }}</slot>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="row.key"
          class="vfk-table__row"
          :class="rowClass(row.selected)"
          :data-selected="row.selected ? 'true' : undefined"
        >
          <td
            v-for="column in columns"
            :key="column.key"
            class="vfk-table__cell"
            :style="columnStyle(column)"
          >
            <slot
              :name="`cell-${column.key}`"
              :item="row.item"
              :index="row.index"
              :column="column"
              :value="getCellValue(row.item, column.key)"
            >
              {{ getCellText(column, row.item, row.index) }}
            </slot>
          </td>
        </tr>
        <tr v-if="!rows.length" class="vfk-table__empty-row">
          <td class="vfk-table__empty-cell" :colspan="Math.max(1, columns.length)">
            <slot name="empty" :columns="columns">{{ emptyText }}</slot>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
