import { mount, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { VfkTable } from './index'
import type { TableColumn } from './types'

interface User {
  id: number
  name: string
  score: number
  note?: string | null
  joined?: Date
}

const columns: TableColumn<User>[] = [
  { key: 'name', title: '姓名' },
  { key: 'score', title: '得分', align: 'end', width: '96px', minWidth: '80px', sortable: true },
]

const items: User[] = [
  { id: 1, name: 'Ada', score: 92 },
  { id: 2, name: 'Grace', score: 98 },
  { id: 3, name: 'Linus', score: 88 },
]

const cellText = (wrapper: VueWrapper, columnIndex: number) =>
  wrapper.findAll('tbody tr').map((row) => row.findAll('td')[columnIndex].text())

describe('VfkTable', () => {
  it('渲染原生表格结构、列宽、对齐、caption 与无障碍名称', () => {
    const wrapper = mount(VfkTable, {
      props: {
        columns,
        items,
        rowKey: 'id',
        caption: '成员',
        ariaLabel: '成员列表',
        size: 'small',
        stickyHeader: true,
        maxHeight: '320px',
      },
      attrs: { class: 'custom-table' },
    })

    expect(wrapper.classes()).toEqual(expect.arrayContaining(['vfk-table-scroll', 'custom-table']))
    const table = wrapper.find('table')
    expect(table.classes()).toEqual(
      expect.arrayContaining(['vfk-table', 'vfk-table--small', 'vfk-table--sticky']),
    )
    expect(table.attributes('aria-label')).toBe('成员列表')
    expect(wrapper.attributes('style')).toContain('max-height: 320px')
    expect(wrapper.find('caption').text()).toBe('成员')

    const headers = wrapper.findAll('thead th')
    expect(headers).toHaveLength(2)
    expect(headers[0].attributes('scope')).toBe('col')
    expect(headers[0].attributes('aria-sort')).toBeUndefined()
    expect(headers[1].attributes('aria-sort')).toBe('none')
    expect(headers[1].attributes('style')).toContain('text-align: end')
    expect(headers[1].attributes('style')).toContain('min-width: 80px')

    const cols = wrapper.findAll('col')
    expect(cols[1].attributes('style')).toContain('width: 96px')

    const cells = wrapper.findAll('tbody tr')[0].findAll('td')
    expect(cells.map((cell) => cell.text())).toEqual(['Ada', '92'])
    expect(cells[1].attributes('style')).toContain('text-align: end')
    expect(cells[1].attributes('style')).toContain('min-width: 80px')
  })

  it('默认单元格文本支持 formatter，空值渲染为空字符串', () => {
    const wrapper = mount(VfkTable, {
      props: {
        columns: [
          { key: 'name', title: '姓名' },
          { key: 'score', title: '得分', formatter: (value) => `${value} 分` },
          { key: 'note', title: '备注' },
        ],
        items: [{ id: 1, name: 'Ada', score: 92, note: null }],
        rowKey: 'id',
      },
    })

    const cells = wrapper.findAll('tbody td')
    expect(cells.map((cell) => cell.text())).toEqual(['Ada', '92 分', ''])
  })

  it('支持 cell-<key>、header-<key> 与 empty 插槽', () => {
    const Host = defineComponent({
      components: { VfkTable },
      setup() {
        const users = ref<User[]>(items)
        return { users, columns }
      },
      template: `
        <VfkTable :columns="columns" :items="users" row-key="id">
          <template #cell-name="{ item }"><strong class="name">{{ item.name }}</strong></template>
          <template #header-score>总分</template>
        </VfkTable>
      `,
    })

    const wrapper = mount(Host)
    expect(wrapper.findAll('tbody tr')).toHaveLength(3)
    expect(wrapper.findAll('tbody tr')[0].find('strong.name').text()).toBe('Ada')
    expect(wrapper.findAll('thead th')[1].text()).toBe('总分')

    const emptyWrapper = mount(VfkTable, {
      props: { columns, items: [], rowKey: 'id' },
      slots: { empty: () => h('span', { class: 'empty-slot' }, '没有成员') },
    })
    expect(emptyWrapper.find('.empty-slot').text()).toBe('没有成员')
  })

  it('未传 sort 时点击表头在升序与降序之间切换，并派发排序事件', async () => {
    const wrapper = mount(VfkTable, {
      props: { columns, items, rowKey: 'id' },
    })
    const scoreHeader = wrapper.findAll('thead th')[1]

    await scoreHeader.find('button').trigger('click')
    expect(scoreHeader.attributes('aria-sort')).toBe('ascending')
    expect(scoreHeader.find('.vfk-table__sort-icon').exists()).toBe(true)
    expect(cellText(wrapper, 1)).toEqual(['88', '92', '98'])
    expect(wrapper.emitted('update:sort')?.[0]).toEqual([
      { column: 'score', direction: 'ascending' },
    ])
    expect(wrapper.emitted('sort-change')?.[0]?.[0]).toEqual({
      column: 'score',
      direction: 'ascending',
    })

    await scoreHeader.find('button').trigger('click')
    expect(scoreHeader.attributes('aria-sort')).toBe('descending')
    expect(cellText(wrapper, 1)).toEqual(['98', '92', '88'])
    expect(wrapper.emitted('update:sort')?.[1]).toEqual([
      { column: 'score', direction: 'descending' },
    ])
  })

  it('defaultSort 作为非受控初始状态，非排序列不渲染排序按钮', () => {
    const wrapper = mount(VfkTable, {
      props: {
        columns,
        items,
        rowKey: 'id',
        defaultSort: { column: 'score', direction: 'descending' },
      },
    })

    expect(wrapper.findAll('thead th')[1].attributes('aria-sort')).toBe('descending')
    expect(cellText(wrapper, 1)).toEqual(['98', '92', '88'])
    expect(wrapper.findAll('thead th')[0].find('button').exists()).toBe(false)
  })

  it('传入 sort 后为受控模式，点击只派发事件，显示顺序由父级决定', async () => {
    const wrapper = mount(VfkTable, {
      props: {
        columns,
        items,
        rowKey: 'id',
        sort: { column: 'score', direction: 'ascending' },
      },
    })
    const scoreHeader = wrapper.findAll('thead th')[1]
    expect(cellText(wrapper, 1)).toEqual(['88', '92', '98'])

    await scoreHeader.find('button').trigger('click')
    expect(wrapper.emitted('update:sort')?.[0]).toEqual([
      { column: 'score', direction: 'descending' },
    ])
    expect(scoreHeader.attributes('aria-sort')).toBe('ascending')
    expect(cellText(wrapper, 1)).toEqual(['88', '92', '98'])

    await wrapper.setProps({ sort: { column: 'score', direction: 'descending' } })
    expect(scoreHeader.attributes('aria-sort')).toBe('descending')
    expect(cellText(wrapper, 1)).toEqual(['98', '92', '88'])
  })

  it('跨列切换排序时旧列恢复 aria-sort="none" 并隐藏箭头', async () => {
    const sortableColumns: TableColumn<User>[] = [
      { key: 'name', title: '姓名', sortable: true },
      { key: 'score', title: '得分', sortable: true },
    ]
    const wrapper = mount(VfkTable, {
      props: { columns: sortableColumns, items, rowKey: 'id' },
    })
    const nameHeader = wrapper.findAll('thead th')[0]
    const scoreHeader = wrapper.findAll('thead th')[1]

    await nameHeader.find('button').trigger('click')
    expect(nameHeader.attributes('aria-sort')).toBe('ascending')
    expect(nameHeader.find('.vfk-table__sort-icon').exists()).toBe(true)

    await scoreHeader.find('button').trigger('click')
    expect(scoreHeader.attributes('aria-sort')).toBe('ascending')
    expect(scoreHeader.find('.vfk-table__sort-icon').exists()).toBe(true)
    expect(nameHeader.attributes('aria-sort')).toBe('none')
    expect(nameHeader.find('.vfk-table__sort-icon').exists()).toBe(false)
  })

  it('受控 sort 重置为 undefined 时清空排序状态并恢复原始顺序', async () => {
    const wrapper = mount(VfkTable, {
      props: { columns, items, rowKey: 'id' },
    })
    const scoreHeader = wrapper.findAll('thead th')[1]

    await scoreHeader.find('button').trigger('click')
    expect(cellText(wrapper, 1)).toEqual(['88', '92', '98'])

    await wrapper.setProps({ sort: { column: 'score', direction: 'descending' } })
    expect(cellText(wrapper, 1)).toEqual(['98', '92', '88'])

    await wrapper.setProps({ sort: undefined })
    expect(scoreHeader.attributes('aria-sort')).toBe('none')
    expect(cellText(wrapper, 1)).toEqual(['92', '98', '88'])
  })

  it('manualSort 只报告排序状态，不改动 items 顺序', async () => {
    const wrapper = mount(VfkTable, {
      props: {
        columns,
        items,
        rowKey: 'id',
        manualSort: true,
        sort: { column: 'score', direction: 'ascending' },
      },
    })

    expect(cellText(wrapper, 1)).toEqual(['92', '98', '88'])
    await wrapper.findAll('thead th')[1].find('button').trigger('click')
    expect(wrapper.emitted('update:sort')?.[0]).toEqual([
      { column: 'score', direction: 'descending' },
    ])
    expect(cellText(wrapper, 1)).toEqual(['92', '98', '88'])
  })

  it('支持自定义比较函数与日期默认比较规则', () => {
    const customColumns: TableColumn<User>[] = [{ key: 'name', title: '姓名', sortable: true }]
    const customWrapper = mount(VfkTable, {
      props: {
        columns: customColumns,
        items,
        rowKey: 'id',
        sort: { column: 'name', direction: 'ascending' },
        sortComparator: (left: User, right: User) => right.name.localeCompare(left.name),
      },
    })

    expect(cellText(customWrapper, 0)).toEqual(['Linus', 'Grace', 'Ada'])

    const dateWrapper = mount(VfkTable, {
      props: {
        columns: [
          { key: 'name', title: '姓名' },
          { key: 'joined', title: '加入时间', sortable: true },
        ],
        items: [
          { id: 1, name: 'Ada', score: 0, joined: new Date('2024-03-01') },
          { id: 2, name: 'Grace', score: 0, joined: new Date('2023-01-01') },
        ],
        rowKey: 'id',
        sort: { column: 'joined', direction: 'ascending' },
      },
    })

    expect(cellText(dateWrapper, 0)).toEqual(['Grace', 'Ada'])
  })

  it('默认比较把 null、undefined、NaN 与无效日期按缺失值排序', () => {
    interface ScoreRow {
      id: number
      name: string
      score?: number | null
    }
    const scoreColumns: TableColumn<ScoreRow>[] = [
      { key: 'name', title: '姓名' },
      { key: 'score', title: '得分', sortable: true },
    ]
    const wrapper = mount(VfkTable, {
      props: {
        columns: scoreColumns,
        items: [
          { id: 1, name: 'NaN', score: Number.NaN },
          { id: 2, name: 'Null', score: null },
          { id: 3, name: 'Undefined' },
          { id: 4, name: 'Two', score: 2 },
          { id: 5, name: 'One', score: 1 },
        ],
        rowKey: 'id',
        sort: { column: 'score', direction: 'ascending' },
      },
    })
    expect(cellText(wrapper, 0)).toEqual(['NaN', 'Null', 'Undefined', 'One', 'Two'])

    interface DateRow {
      id: number
      name: string
      joined: Date
    }
    const dateColumns: TableColumn<DateRow>[] = [
      { key: 'name', title: '姓名' },
      { key: 'joined', title: '加入时间', sortable: true },
    ]
    const dateWrapper = mount(VfkTable, {
      props: {
        columns: dateColumns,
        items: [
          { id: 1, name: 'Invalid', joined: new Date('invalid') },
          { id: 2, name: 'Valid', joined: new Date('2024-01-01') },
        ],
        rowKey: 'id',
        sort: { column: 'joined', direction: 'ascending' },
      },
    })
    expect(cellText(dateWrapper, 0)).toEqual(['Invalid', 'Valid'])
  })

  it('selectedKeys 与 selectedAppearance 表达选中行外观', () => {
    const wrapper = mount(VfkTable, {
      props: {
        columns,
        items,
        rowKey: 'id',
        selectedKeys: [2],
        selectedAppearance: 'brand',
      },
    })

    const rows = wrapper.findAll('tbody tr')
    expect(rows[1].classes()).toEqual(
      expect.arrayContaining(['vfk-table__row--selected', 'vfk-table__row--brand']),
    )
    expect(rows[1].attributes('data-selected')).toBe('true')
    expect(rows[0].attributes('data-selected')).toBeUndefined()

    const neutralWrapper = mount(VfkTable, {
      props: { columns, items, rowKey: (item: object) => (item as User).name, selectedKeys: ['Grace'] },
    })
    expect(neutralWrapper.findAll('tbody tr')[1].classes()).toContain('vfk-table__row--neutral')
  })

  it('items 为空时渲染整行空状态，使用默认文案并按列数合并单元格', () => {
    const wrapper = mount(VfkTable, {
      props: { columns, items: [], rowKey: 'id' },
    })

    const emptyCell = wrapper.find('.vfk-table__empty-cell')
    expect(emptyCell.text()).toBe('暂无数据')
    expect(emptyCell.attributes('colspan')).toBe('2')
    expect(wrapper.findAll('thead th')[1].attributes('aria-sort')).toBe('none')
  })

  it('暴露滚动容器与原生 table 元素', () => {
    const wrapper = mount(VfkTable, {
      props: { columns, items, rowKey: 'id' },
    })
    const vm = wrapper.vm as unknown as {
      el: HTMLDivElement | null
      table: HTMLTableElement | null
    }

    expect(vm.el).toBe(wrapper.element)
    expect(vm.table).toBe(wrapper.find('table').element)
  })
})
