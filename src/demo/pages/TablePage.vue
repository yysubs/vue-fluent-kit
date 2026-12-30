<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkButton,
  VfkCheckbox,
  VfkTable,
  type TableCellEventPayload,
  type TableColumn,
  type TableKey,
  type TableRowEventPayload,
  type TableSelectedAppearance,
  type TableSize,
  type TableSort,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

interface Member {
  id: number
  name: string
  role: string
  score: number
  joined: string
}

const members = computed<Member[]>(() => [
  {
    id: 1,
    name: 'Ada Lovelace',
    role: messages.value.controls.table.roleDesign,
    score: 92,
    joined: '2024-03-18',
  },
  {
    id: 2,
    name: 'Grace Hopper',
    role: messages.value.controls.table.roleEngineering,
    score: 98,
    joined: '2023-11-02',
  },
  {
    id: 3,
    name: 'Linus Torvalds',
    role: messages.value.controls.table.roleResearch,
    score: 88,
    joined: '2024-01-09',
  },
  {
    id: 4,
    name: 'Margaret Hamilton',
    role: messages.value.controls.table.roleOperations,
    score: 95,
    joined: '2022-07-26',
  },
])

const columns = computed<TableColumn<Member>[]>(() => [
  { key: 'name', title: messages.value.controls.table.colName, sortable: true, width: '200px' },
  { key: 'role', title: messages.value.controls.table.colRole, width: '150px' },
  {
    key: 'score',
    title: messages.value.controls.table.colScore,
    sortable: true,
    align: 'end',
    width: '88px',
  },
  {
    key: 'joined',
    title: messages.value.controls.table.colJoined,
    align: 'end',
    width: '120px',
  },
])

const playgroundSort = ref<TableSort | undefined>({
  column: 'score',
  direction: 'descending',
})
const sortingSort = ref<TableSort | undefined>({
  column: 'score',
  direction: 'descending',
})
const selected = ref<TableKey[]>([2])
const playgroundSize = ref<TableSize>('medium')
const playgroundAppearance = ref<TableSelectedAppearance>('brand')
const playgroundSticky = ref(false)

const playgroundSizeModel = computed({
  get: () => playgroundSize.value,
  set: (value: string) => {
    playgroundSize.value = value as TableSize
  },
})
const playgroundAppearanceModel = computed({
  get: () => playgroundAppearance.value,
  set: (value: string) => {
    playgroundAppearance.value = value as TableSelectedAppearance
  },
})
const showSelected = computed({
  get: () => selected.value.length > 0,
  set: (value: boolean) => {
    selected.value = value ? [2] : []
  },
})

const sizes = computed(() => [
  { value: 'medium' as const, label: messages.value.controls.table.sizeMedium },
  { value: 'small' as const, label: messages.value.controls.table.sizeSmall },
  { value: 'extra-small' as const, label: messages.value.controls.table.sizeExtraSmall },
])

const longMembers = computed<Member[]>(() =>
  Array.from({ length: 12 }, (_, index) => ({
    ...members.value[index % members.value.length],
    id: index + 1,
  })),
)

function formatSort(sort: TableSort | undefined) {
  return sort ? `${sort.column} · ${sort.direction}` : messages.value.controls.table.noneLabel
}

const playgroundSortValue = computed(() => formatSort(playgroundSort.value))
const sortingSortValue = computed(() => formatSort(sortingSort.value))

const selectedNames = computed(() => {
  const names = members.value
    .filter((member) => selected.value.includes(member.id))
    .map((member) => member.name)
  return names.length ? names.join(', ') : messages.value.controls.table.noneLabel
})

const enhancedMembers = computed<
  Array<Member & { tasks: number; attendance: number }>
>(() => [
  { ...members.value[0], id: 1, tasks: 18, attendance: 98 },
  { ...members.value[1], id: 2, tasks: 24, attendance: 100 },
  { ...members.value[2], id: 3, tasks: 15, attendance: 94 },
  { ...members.value[3], id: 4, tasks: 21, attendance: 97 },
  { ...members.value[0], id: 5, name: 'Alan Turing', tasks: 20, attendance: 99 },
  { ...members.value[1], id: 6, name: 'Barbara Liskov', tasks: 19, attendance: 96 },
  { ...members.value[2], id: 7, name: 'Donald Knuth', tasks: 16, attendance: 95 },
  { ...members.value[3], id: 8, name: 'Katherine Johnson', tasks: 22, attendance: 100 },
])

type EnhancedMember = Member & { tasks: number; attendance: number }

const enhancedSelected = ref<TableKey[]>([2])
const enhancedSort = ref<TableSort | undefined>({
  column: 'score',
  direction: 'descending',
})
const lastDblclick = ref('')

const enhancedColumns = computed<TableColumn<EnhancedMember>[]>(() => [
  {
    key: 'name',
    title: messages.value.controls.table.colName,
    sticky: true,
    rowHeader: true,
    sortable: true,
    width: '200px',
    minWidth: '180px',
    headerTitle: messages.value.controls.table.headerNameTitle,
    cellClass: ({ item }) => ({
      'vfk-selection-indicator': true,
      'vfk-is-selected': enhancedSelected.value.includes(item.id),
    }),
  },
  {
    key: 'role',
    title: messages.value.controls.table.colRole,
    width: '160px',
    minWidth: '140px',
  },
  {
    key: 'score',
    title: messages.value.controls.table.colScore,
    sortable: true,
    align: 'end',
    width: '120px',
    minWidth: '100px',
    cellClass: ({ value }) => ({
      'demo-table-cell--highlight': Number(value) >= 95,
    }),
    cellTitle: ({ value }) =>
      messages.value.controls.table.cellScoreTitle.replace('{score}', String(value)),
  },
  {
    key: 'tasks',
    title: messages.value.controls.table.colTasks,
    sortable: true,
    align: 'end',
    width: '140px',
    minWidth: '120px',
  },
  {
    key: 'attendance',
    title: messages.value.controls.table.colAttendance,
    align: 'end',
    width: '140px',
    minWidth: '120px',
    formatter: (value) => `${String(value)}%`,
  },
  {
    key: 'joined',
    title: messages.value.controls.table.colJoined,
    align: 'end',
    width: '160px',
    minWidth: '140px',
  },
])

const enhancedSummary = computed(() => {
  const list = enhancedMembers.value
  const totalScore = list.reduce((sum, item) => sum + item.score, 0)
  const totalTasks = list.reduce((sum, item) => sum + item.tasks, 0)
  const totalAttendance = list.reduce((sum, item) => sum + item.attendance, 0)
  return {
    count: list.length,
    avgScore: (totalScore / list.length).toFixed(1),
    totalTasks,
    avgAttendance: `${Math.round(totalAttendance / list.length)}%`,
  }
})

function handleEnhancedRowClick(payload: TableRowEventPayload<EnhancedMember>) {
  enhancedSelected.value = [payload.key]
}

function handleEnhancedCellDblclick(payload: TableCellEventPayload<EnhancedMember>) {
  lastDblclick.value = `${payload.item.name} · ${payload.column.key} = ${String(payload.value)}`
}

const enhancedSortValue = computed(() => formatSort(enhancedSort.value))
const enhancedDblclickValue = computed(
  () => lastDblclick.value || messages.value.controls.table.dblclickEmpty,
)
const enhancedFooterRowsLabel = computed(() =>
  messages.value.controls.table.footerRows.replace('{count}', String(enhancedSummary.value.count)),
)

const tocItems = computed<TocItem[]>(() => [
  { id: 'table-playground', label: messages.value.controls.playground },
  { id: 'table-sizes', label: messages.value.controls.table.secSizes },
  { id: 'table-sorting', label: messages.value.controls.table.secSorting },
  { id: 'table-selection', label: messages.value.controls.table.secSelection },
  { id: 'table-states', label: messages.value.controls.table.secStates },
  { id: 'table-enhanced', label: messages.value.controls.table.secEnhanced },
  { id: 'table-api', label: 'API' },
])

const playgroundCode = computed(() => {
  const lines = [
    '<VfkTable',
    '  v-model:sort="playgroundSort"',
    '  :columns="columns"',
    `  :items="${playgroundSticky.value ? 'longMembers' : 'members'}"`,
    '  row-key="id"',
    `  size="${playgroundSize.value}"`,
    '  :selected-keys="selected"',
    `  selected-appearance="${playgroundAppearance.value}"`,
  ]
  if (playgroundSticky.value) {
    lines.push('  sticky-header', '  max-height="220px"')
  }
  lines.push(
    '>',
    '  <template #cell-score="{ value }">',
    '    <strong>{{ value }}</strong>',
    '  </template>',
    '</VfkTable>',
  )
  return lines.join('\n')
})

const sizesCode = computed(() => `<VfkTable size="medium" :columns="columns" :items="members" row-key="id" />
<VfkTable size="small" :columns="columns" :items="members" row-key="id" />
<VfkTable size="extra-small" :columns="columns" :items="members" row-key="id" />`)

const sortingCode = computed(() => `<VfkTable v-model:sort="sortingSort" :columns="columns" :items="members" row-key="id" />

<VfkButton appearance="secondary" :disabled="!sortingSort" @click="sortingSort = undefined">
  ${messages.value.controls.table.resetSort}
</VfkButton>`)

const selectionCode = computed(() => `<VfkTable
  :columns="columns"
  :items="members"
  row-key="id"
  :selected-keys="[2]"
  selected-appearance="brand"
/>
<VfkTable
  :columns="columns"
  :items="members"
  row-key="id"
  :selected-keys="[2]"
  selected-appearance="neutral"
/>`)

const emptyCode = computed(() => `<VfkTable
  :columns="columns"
  :items="[]"
  row-key="id"
  empty-text="${messages.value.controls.table.emptyText}"
/>`)

const stickyCode = computed(() => `<VfkTable
  sticky-header
  max-height="220px"
  :columns="columns"
  :items="longMembers"
  row-key="id"
/>`)

const enhancedCode = computed(() => `<VfkTable
  v-model:sort="enhancedSort"
  clearable-sort
  default-sort-direction="descending"
  sticky-header
  max-height="280px"
  :columns="enhancedColumns"
  :items="enhancedMembers"
  row-key="id"
  :selected-keys="enhancedSelected"
  selected-appearance="brand"
  @row-click="handleEnhancedRowClick"
  @cell-dblclick="handleEnhancedCellDblclick"
>
  <template #footer>
    <tr>
      <th scope="row" class="vfk-table__cell--sticky">${messages.value.controls.table.footerSummary}</th>
      <td></td>
      <td style="text-align: end">{{ enhancedSummary.avgScore }}</td>
      <td style="text-align: end">{{ enhancedSummary.totalTasks }}</td>
      <td style="text-align: end">{{ enhancedSummary.avgAttendance }}</td>
      <td style="text-align: end">{{ enhancedFooterRowsLabel }}</td>
    </tr>
  </template>
</VfkTable>`)

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'columns',
    type: 'TableColumn<T>[]',
    defaultValue: '—',
    description: messages.value.controls.table.apiColumns,
  },
  {
    name: 'items',
    type: 'T[]',
    defaultValue: '—',
    description: messages.value.controls.table.apiItems,
  },
  {
    name: 'rowKey',
    type: 'string | ((item, index) => TableKey)',
    defaultValue: "'id' / index",
    description: messages.value.controls.table.apiRowKey,
  },
  {
    name: 'size',
    type: "'medium' | 'small' | 'extra-small'",
    defaultValue: "'medium'",
    description: messages.value.controls.table.apiSize,
  },
  {
    name: 'sort',
    type: 'TableSort | undefined',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiSort,
  },
  {
    name: 'defaultSort',
    type: 'TableSort',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiDefaultSort,
  },
  {
    name: 'clearableSort',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.table.apiClearableSort,
  },
  {
    name: 'defaultSortDirection',
    type: "'ascending' | 'descending'",
    defaultValue: "'ascending'",
    description: messages.value.controls.table.apiDefaultSortDirection,
  },
  {
    name: 'manualSort',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.table.apiManualSort,
  },
  {
    name: 'sortComparator',
    type: '(a, b, column) => number',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiSortComparator,
  },
  {
    name: 'selectedKeys',
    type: 'TableKey[]',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiSelectedKeys,
  },
  {
    name: 'selectedAppearance',
    type: "'neutral' | 'brand'",
    defaultValue: "'neutral'",
    description: messages.value.controls.table.apiSelectedAppearance,
  },
  {
    name: 'stickyHeader',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.table.apiStickyHeader,
  },
  {
    name: 'maxHeight',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiMaxHeight,
  },
  {
    name: 'emptyText',
    type: 'string',
    defaultValue: "'暂无数据'",
    description: messages.value.controls.table.apiEmptyText,
  },
  {
    name: 'ariaLabel',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiAriaLabel,
  },
  {
    name: 'caption',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiCaption,
  },
  {
    name: 'rowClass',
    type: 'TableClassValue | ((context) => TableClassValue)',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiRowClass,
  },
  {
    name: 'rowAttrs',
    type: 'TableAttrs | ((context) => TableAttrs | undefined)',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiRowAttrs,
  },
])

const columnRows = computed<ApiRow[]>(() => [
  {
    name: 'sticky',
    type: "boolean | 'start'",
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiColSticky,
  },
  {
    name: 'rowHeader',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.table.apiColRowHeader,
  },
  {
    name: 'headerClass',
    type: 'TableClassValue | ((column) => TableClassValue)',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiColHeaderClass,
  },
  {
    name: 'headerTitle',
    type: 'string | ((column) => string | undefined)',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiColHeaderTitle,
  },
  {
    name: 'cellClass',
    type: 'TableClassValue | ((context) => TableClassValue)',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiColCellClass,
  },
  {
    name: 'cellTitle',
    type: 'string | ((context) => string | undefined)',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiColCellTitle,
  },
  {
    name: 'cellAttrs',
    type: 'TableAttrs | ((context) => TableAttrs | undefined)',
    defaultValue: 'undefined',
    description: messages.value.controls.table.apiColCellAttrs,
  },
])

const eventSlotRows = computed<ApiRow[]>(() => [
  {
    name: '@update:sort',
    type: '(sort: TableSort | undefined) => void',
    description: messages.value.controls.table.apiUpdateSort,
  },
  {
    name: '@sort-change',
    type: '(sort: TableSort | undefined, event: Event) => void',
    description: messages.value.controls.table.apiSortChange,
  },
  {
    name: '@row-click',
    type: '(payload: TableRowEventPayload<T>) => void',
    description: messages.value.controls.table.apiRowClick,
  },
  {
    name: '@cell-click',
    type: '(payload: TableCellEventPayload<T>) => void',
    description: messages.value.controls.table.apiCellClick,
  },
  {
    name: '@cell-dblclick',
    type: '(payload: TableCellEventPayload<T>) => void',
    description: messages.value.controls.table.apiCellDblclick,
  },
  {
    name: '#cell-<key>',
    type: '{ item, index, column, value }',
    description: messages.value.controls.table.apiCellSlot,
  },
  {
    name: '#header-<key>',
    type: '{ column }',
    description: messages.value.controls.table.apiHeaderSlot,
  },
  {
    name: '#empty',
    type: '{ columns }',
    description: messages.value.controls.table.apiEmptySlot,
  },
  {
    name: '#footer',
    type: '{ columns }',
    description: messages.value.controls.table.apiFooterSlot,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Table</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkTable</span>
            <span class="demo-tag">Light DOM</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.table.desc }}</p>
      </header>

      <section id="table-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <div class="demo-table-stage">
              <VfkTable
                v-model:sort="playgroundSort"
                :columns="columns"
                :items="playgroundSticky ? longMembers : members"
                row-key="id"
                :size="playgroundSize"
                :selected-keys="selected"
                :selected-appearance="playgroundAppearance"
                :sticky-header="playgroundSticky"
                :max-height="playgroundSticky ? '220px' : undefined"
              >
                <template #cell-score="{ value }">
                  <strong>{{ value }}</strong>
                </template>
              </VfkTable>
            </div>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="table-size">size</label>
              <select id="table-size" v-model="playgroundSizeModel" class="demo-native-select">
                <option v-for="size in sizes" :key="size.value" :value="size.value">
                  {{ size.label }}
                </option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="table-appearance">
                selectedAppearance
              </label>
              <select
                id="table-appearance"
                v-model="playgroundAppearanceModel"
                class="demo-native-select"
              >
                <option value="brand">{{ messages.controls.table.brandLabel }}</option>
                <option value="neutral">{{ messages.controls.table.neutralLabel }}</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="playgroundSticky" :label="messages.controls.table.stickyTitle" />
              <VfkCheckbox v-model="showSelected" :label="messages.controls.table.toggleSelected" />
            </div>
          </template>

          <template #readout>
            <span>{{ messages.controls.table.sortLabel }}:</span>
            <code class="demo-inline-code">{{ playgroundSortValue }}</code>
            <span>{{ messages.controls.table.selectedLabel }}:</span>
            <code class="demo-inline-code">{{ selectedNames }}</code>
          </template>
        </DemoPlayground>
      </section>

      <section id="table-sizes" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.table.secSizes }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.table.cardSizesTitle"
          :description="messages.controls.table.cardSizesDesc"
          :code="sizesCode"
          full
        >
          <div class="demo-table-stack">
            <div v-for="size in sizes" :key="size.value" class="demo-table-sample">
              <span class="demo-table-sample__label">{{ size.label }}</span>
              <VfkTable :columns="columns" :items="members" row-key="id" :size="size.value" />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="table-sorting" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.table.secSorting }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.table.cardSortingTitle"
          :description="messages.controls.table.cardSortingDesc"
          :code="sortingCode"
          full
        >
          <div class="demo-table-stage">
            <div class="demo-row">
              <VfkButton
                appearance="secondary"
                :disabled="!sortingSort"
                @click="sortingSort = undefined"
              >
                {{ messages.controls.table.resetSort }}
              </VfkButton>
              <span class="demo-table-readout">
                {{ messages.controls.table.sortLabel }}
                <code class="demo-inline-code">{{ sortingSortValue }}</code>
              </span>
            </div>
            <VfkTable v-model:sort="sortingSort" :columns="columns" :items="members" row-key="id" />
          </div>
        </DemoCard>
      </section>

      <section id="table-selection" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.table.secSelection }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.table.cardSelectionTitle"
          :description="messages.controls.table.cardSelectionDesc"
          :code="selectionCode"
          full
        >
          <div class="demo-table-grid">
            <div class="demo-table-sample">
              <span class="demo-table-sample__label">
                {{ messages.controls.table.brandLabel }}
              </span>
              <VfkTable
                :columns="columns"
                :items="members"
                row-key="id"
                :selected-keys="[2]"
                selected-appearance="brand"
              />
            </div>
            <div class="demo-table-sample">
              <span class="demo-table-sample__label">
                {{ messages.controls.table.neutralLabel }}
              </span>
              <VfkTable
                :columns="columns"
                :items="members"
                row-key="id"
                :selected-keys="[2]"
                selected-appearance="neutral"
              />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="table-states" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.table.secStates }}</h2>
        </div>

        <div class="demo-stack">
          <DemoCard
            :title="messages.controls.table.emptyTitle"
            :description="messages.controls.table.emptyDesc"
            :code="emptyCode"
            full
          >
            <VfkTable
              :columns="columns"
              :items="[]"
              row-key="id"
              :empty-text="messages.controls.table.emptyText"
            />
          </DemoCard>

          <DemoCard
            :title="messages.controls.table.stickyTitle"
            :description="messages.controls.table.stickyDesc"
            :code="stickyCode"
            full
          >
            <VfkTable
              class="demo-table-sticky"
              sticky-header
              max-height="220px"
              :columns="columns"
              :items="longMembers"
              row-key="id"
            />
            <p class="demo-table-hint">{{ messages.controls.table.stickyHint }}</p>
          </DemoCard>
        </div>
      </section>

      <section id="table-enhanced" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.table.secEnhanced }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.table.cardEnhancedTitle"
          :description="messages.controls.table.cardEnhancedDesc"
          :code="enhancedCode"
          full
        >
          <div class="demo-table-stage">
            <div class="demo-row">
              <span class="demo-table-readout">
                {{ messages.controls.table.sortLabel }}
                <code class="demo-inline-code">{{ enhancedSortValue }}</code>
              </span>
              <span class="demo-table-readout">
                {{ messages.controls.table.dblclickLabel }}
                <code class="demo-inline-code">{{ enhancedDblclickValue }}</code>
              </span>
            </div>
            <VfkTable
              v-model:sort="enhancedSort"
              class="demo-table-enhanced"
              clearable-sort
              default-sort-direction="descending"
              sticky-header
              max-height="280px"
              :columns="enhancedColumns"
              :items="enhancedMembers"
              row-key="id"
              :selected-keys="enhancedSelected"
              selected-appearance="brand"
              @row-click="handleEnhancedRowClick"
              @cell-dblclick="handleEnhancedCellDblclick"
            >
              <template #footer>
                <tr>
                  <th scope="row" class="vfk-table__cell--sticky">
                    {{ messages.controls.table.footerSummary }}
                  </th>
                  <td></td>
                  <td style="text-align: end">{{ enhancedSummary.avgScore }}</td>
                  <td style="text-align: end">{{ enhancedSummary.totalTasks }}</td>
                  <td style="text-align: end">{{ enhancedSummary.avgAttendance }}</td>
                  <td style="text-align: end">{{ enhancedFooterRowsLabel }}</td>
                </tr>
              </template>
            </VfkTable>
            <p class="demo-table-hint">{{ messages.controls.table.enhancedHint }}</p>
          </div>
        </DemoCard>
      </section>

      <section id="table-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="Props" :rows="propRows" />
          <DemoApiTable
            :title="messages.controls.table.columnFieldsTitle"
            :rows="columnRows"
          />
          <DemoApiTable
            :title="messages.controls.eventsSlots"
            :kind-label="messages.controls.eventsSlots"
            :rows="eventSlotRows"
            :show-default="false"
          />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
