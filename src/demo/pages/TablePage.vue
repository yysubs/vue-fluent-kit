<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkButton,
  VfkTable,
  type TableColumn,
  type TableKey,
  type TableSort,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoIcons from '../components/DemoIcons.vue'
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

const sort = ref<TableSort | undefined>({ column: 'score', direction: 'descending' })
const selected = ref<TableKey[]>([2])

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

const sortValue = computed(() =>
  sort.value
    ? `${sort.value.column} · ${sort.value.direction}`
    : messages.value.controls.table.noneLabel,
)

const selectedNames = computed(() => {
  const names = members.value
    .filter((member) => selected.value.includes(member.id))
    .map((member) => member.name)
  return names.length ? names.join(', ') : messages.value.controls.table.noneLabel
})

function toggleSelected() {
  selected.value = selected.value.length ? [] : [2]
}

const tocItems = computed<TocItem[]>(() => [
  { id: 'table-playground', label: messages.value.controls.playground },
  { id: 'table-sizes', label: messages.value.controls.table.secSizes },
  { id: 'table-sorting', label: messages.value.controls.table.secSorting },
  { id: 'table-selection', label: messages.value.controls.table.secSelection },
  { id: 'table-states', label: messages.value.controls.table.secStates },
  { id: 'table-api', label: 'API' },
])

const playgroundCode = computed(() => `<VfkTable
  v-model:sort="sort"
  :columns="columns"
  :items="members"
  row-key="id"
  :selected-keys="selected"
  selected-appearance="brand"
>
  <template #cell-score="{ value }">
    <strong>{{ value }}</strong>
  </template>
</VfkTable>`)

const sizesCode = computed(() => `<VfkTable size="medium" :columns="columns" :items="members" row-key="id" />
<VfkTable size="small" :columns="columns" :items="members" row-key="id" />
<VfkTable size="extra-small" :columns="columns" :items="members" row-key="id" />`)

const sortingCode = computed(() => `<VfkTable v-model:sort="sort" :columns="columns" :items="members" row-key="id" />

<VfkButton appearance="secondary" :disabled="!sort" @click="sort = undefined">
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
    type: 'TableSort',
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
])

const eventSlotRows = computed<ApiRow[]>(() => [
  {
    name: '@update:sort',
    type: '(sort: TableSort) => void',
    description: messages.value.controls.table.apiUpdateSort,
  },
  {
    name: '@sort-change',
    type: '(sort: TableSort, event: Event) => void',
    description: messages.value.controls.table.apiSortChange,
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
              <div class="demo-row">
                <VfkButton appearance="secondary" @click="toggleSelected">
                  {{ messages.controls.table.toggleSelected }}
                </VfkButton>
              </div>
              <VfkTable
                v-model:sort="sort"
                :columns="columns"
                :items="members"
                row-key="id"
                :selected-keys="selected"
                selected-appearance="brand"
              >
                <template #cell-score="{ value }">
                  <strong>{{ value }}</strong>
                </template>
              </VfkTable>
            </div>
          </template>

          <template #readout>
            <span>{{ messages.controls.table.sortLabel }}:</span>
            <code class="demo-inline-code">{{ sortValue }}</code>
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
              <VfkButton appearance="secondary" :disabled="!sort" @click="sort = undefined">
                {{ messages.controls.table.resetSort }}
              </VfkButton>
              <span class="demo-table-readout">
                {{ messages.controls.table.sortLabel }}
                <code class="demo-inline-code">{{ sortValue }}</code>
              </span>
            </div>
            <VfkTable v-model:sort="sort" :columns="columns" :items="members" row-key="id" />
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

      <section id="table-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="Props" :rows="propRows" />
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
