import { mount, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { VfkTable } from './index'
import type { TableColumn, TableRowContext } from './types'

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

  it('冻结列为表头与表体附加粘性类，并可与 stickyHeader 及选中指示条共存', () => {
    const stickyColumns: TableColumn<User>[] = [
      {
        key: 'name',
        title: '姓名',
        sticky: true,
        cellClass: ({ item }) => ({
          'vfk-selection-indicator': true,
          'vfk-is-selected': item.id === 2,
        }),
      },
      { key: 'score', title: '得分', sticky: 'start' },
    ]
    const wrapper = mount(VfkTable, {
      props: {
        columns: stickyColumns,
        items,
        rowKey: 'id',
        stickyHeader: true,
        maxHeight: '240px',
        selectedKeys: [2],
      },
    })

    expect(wrapper.find('table').classes()).toContain('vfk-table--sticky')
    const headers = wrapper.findAll('thead th')
    expect(headers[0].classes()).toContain('vfk-table__cell--sticky')
    expect(headers[1].classes()).toContain('vfk-table__cell--sticky')

    const rows = wrapper.findAll('tbody tr')
    const secondRowFirstCell = rows[1].find('td')
    expect(secondRowFirstCell.classes()).toEqual(
      expect.arrayContaining([
        'vfk-table__cell',
        'vfk-table__cell--sticky',
        'vfk-selection-indicator',
        'vfk-is-selected',
      ]),
    )
    expect(rows[1].findAll('td')[1].classes()).toContain('vfk-table__cell--sticky')
  })

  it('rowHeader 列在表体中渲染为 th[scope="row"]，且支持插槽与 formatter', () => {
    const headerColumns: TableColumn<User>[] = [
      {
        key: 'name',
        title: '姓名',
        rowHeader: true,
        formatter: (value) => `成员：${String(value)}`,
      },
      { key: 'score', title: '得分', align: 'end' },
    ]
    const wrapper = mount(VfkTable, {
      props: { columns: headerColumns, items, rowKey: 'id' },
    })

    const firstRow = wrapper.findAll('tbody tr')[0]
    const rowHeader = firstRow.find('th')
    expect(rowHeader.exists()).toBe(true)
    expect(rowHeader.attributes('scope')).toBe('row')
    expect(rowHeader.classes()).toEqual(
      expect.arrayContaining(['vfk-table__cell', 'vfk-table__cell--row-header']),
    )
    expect(rowHeader.text()).toBe('成员：Ada')
    expect(firstRow.findAll('td')).toHaveLength(1)
    expect(firstRow.find('td').text()).toBe('92')

    const SlottedHost = defineComponent({
      components: { VfkTable },
      setup() {
        return { columns: headerColumns, items }
      },
      template: `
        <VfkTable :columns="columns" :items="items" row-key="id">
          <template #cell-name="{ item }">
            <strong class="row-head-slot">{{ item.name }}</strong>
          </template>
        </VfkTable>
      `,
    })
    const slottedWrapper = mount(SlottedHost)
    expect(slottedWrapper.find('tbody th[scope="row"] .row-head-slot').text()).toBe('Ada')
  })

  it('仅在传入 #footer 插槽时渲染 tfoot，并传递 columns 参数', () => {
    const withoutFooter = mount(VfkTable, {
      props: { columns, items, rowKey: 'id' },
    })
    expect(withoutFooter.find('tfoot').exists()).toBe(false)

    let receivedColumns: TableColumn<User>[] = []
    const FooterHost = defineComponent({
      components: { VfkTable },
      setup() {
        function captureColumns(cols: TableColumn<User>[]) {
          receivedColumns = cols
          return undefined
        }
        return { columns, items, captureColumns }
      },
      template: `
        <VfkTable :columns="columns" :items="items" row-key="id">
          <template #footer="{ columns: cols }">
            <tr :data-cols="captureColumns(cols)">
              <th scope="row" class="vfk-table__cell--sticky">汇总</th>
              <td style="text-align: end">278</td>
            </tr>
          </template>
        </VfkTable>
      `,
    })
    const withFooter = mount(FooterHost)

    const footer = withFooter.find('tfoot.vfk-table__footer')
    expect(footer.exists()).toBe(true)
    expect(footer.find('th').text()).toBe('汇总')
    expect(footer.find('td').text()).toBe('278')
    expect(receivedColumns.map((column) => column.key)).toEqual(['name', 'score'])
  })

  it('clearableSort 开启后支持三态循环排序并恢复原始顺序（非受控）', async () => {
    const wrapper = mount(VfkTable, {
      props: { columns, items, rowKey: 'id', clearableSort: true },
    })
    const scoreHeader = wrapper.findAll('thead th')[1]
    const btn = scoreHeader.find('button')

    await btn.trigger('click')
    expect(scoreHeader.attributes('aria-sort')).toBe('ascending')
    expect(cellText(wrapper, 1)).toEqual(['88', '92', '98'])

    await btn.trigger('click')
    expect(scoreHeader.attributes('aria-sort')).toBe('descending')
    expect(cellText(wrapper, 1)).toEqual(['98', '92', '88'])

    await btn.trigger('click')
    expect(scoreHeader.attributes('aria-sort')).toBe('none')
    expect(scoreHeader.find('.vfk-table__sort-icon').exists()).toBe(false)
    expect(cellText(wrapper, 1)).toEqual(['92', '98', '88'])
    expect(wrapper.emitted('update:sort')).toEqual([
      [{ column: 'score', direction: 'ascending' }],
      [{ column: 'score', direction: 'descending' }],
      [undefined],
    ])
    expect(wrapper.emitted('sort-change')?.[2]?.[0]).toBeUndefined()
  })

  it('clearableSort 与 defaultSortDirection="descending" 支持降序起跳的三态循环（非受控与受控）', async () => {
    const uncontrolled = mount(VfkTable, {
      props: {
        columns,
        items,
        rowKey: 'id',
        clearableSort: true,
        defaultSortDirection: 'descending',
      },
    })
    const scoreHeader = uncontrolled.findAll('thead th')[1]
    const btn = scoreHeader.find('button')

    await btn.trigger('click')
    expect(scoreHeader.attributes('aria-sort')).toBe('descending')
    expect(cellText(uncontrolled, 1)).toEqual(['98', '92', '88'])

    await btn.trigger('click')
    expect(scoreHeader.attributes('aria-sort')).toBe('ascending')
    expect(cellText(uncontrolled, 1)).toEqual(['88', '92', '98'])

    await btn.trigger('click')
    expect(scoreHeader.attributes('aria-sort')).toBe('none')
    expect(cellText(uncontrolled, 1)).toEqual(['92', '98', '88'])

    const controlled = mount(VfkTable, {
      props: {
        columns,
        items,
        rowKey: 'id',
        clearableSort: true,
        defaultSortDirection: 'descending',
        sort: { column: 'score', direction: 'ascending' },
      },
    })
    const controlledBtn = controlled.findAll('thead th')[1].find('button')
    await controlledBtn.trigger('click')
    expect(controlled.emitted('update:sort')?.[0]).toEqual([undefined])
    expect(controlled.findAll('thead th')[1].attributes('aria-sort')).toBe('ascending')
  })

  it('受控模式下显式传入 sort: undefined 时点击表头仅派发事件，不写入内部排序状态', async () => {
    const controlledUndefined = mount(VfkTable, {
      props: {
        columns,
        items,
        rowKey: 'id',
        clearableSort: true,
        sort: undefined,
      },
    })
    const scoreHeader = controlledUndefined.findAll('thead th')[1]
    const btn = scoreHeader.find('button')

    await btn.trigger('click')
    expect(controlledUndefined.emitted('update:sort')?.[0]).toEqual([
      { column: 'score', direction: 'ascending' },
    ])
    expect(controlledUndefined.emitted('sort-change')?.[0]?.[0]).toEqual({
      column: 'score',
      direction: 'ascending',
    })
    expect(scoreHeader.attributes('aria-sort')).toBe('none')
    expect(scoreHeader.find('.vfk-table__sort-icon').exists()).toBe(false)
    expect(cellText(controlledUndefined, 1)).toEqual(['92', '98', '88'])
  })

  it('表头、单元格与行属性支持静态与回调合并，并保护内部关键属性', async () => {
    const pointerCalls: string[] = []
    const customColumns: TableColumn<User>[] = [
      {
        key: 'name',
        title: '姓名',
        rowHeader: true,
        headerClass: (col) => `hdr-${col.key}`,
        headerTitle: (col) => `列：${col.title}`,
        cellClass: 'static-name-cell',
        cellTitle: ({ item }) => `姓名：${item.name}`,
        cellAttrs: ({ item, index }) => ({
          class: { 'is-high': item.score >= 95 },
          style: { fontStyle: 'italic' },
          title: '应被 cellTitle 覆盖',
          scope: 'col',
          'data-row-index': String(index),
          onPointerdown: () => {
            pointerCalls.push(item.name)
          },
        }),
      },
      {
        key: 'score',
        title: '得分',
        headerClass: ['hdr-score', { 'hdr-active': true }],
        headerTitle: '成员得分',
        cellClass: ({ value }) => ({ 'score-top': Number(value) >= 95 }),
        cellAttrs: {
          title: '来自 cellAttrs 的提示',
          'data-kind': 'score',
        },
      },
    ]

    const wrapper = mount(VfkTable, {
      props: {
        columns: customColumns,
        items,
        rowKey: 'id',
        selectedKeys: [1],
        rowClass: ({ selected }) => (selected ? 'custom-selected-row' : 'custom-normal-row'),
        rowAttrs: ({ item }: TableRowContext<User>) => ({
          class: `row-id-${item.id}`,
          style: { letterSpacing: '0.02em' },
          'data-selected': 'false',
          'data-member': item.name,
        }),
      },
    })

    const headers = wrapper.findAll('thead th')
    expect(headers[0].classes()).toContain('hdr-name')
    expect(headers[0].attributes('title')).toBe('列：姓名')
    expect(headers[1].classes()).toEqual(expect.arrayContaining(['hdr-score', 'hdr-active']))
    expect(headers[1].attributes('title')).toBe('成员得分')

    const rows = wrapper.findAll('tbody tr')
    expect(rows[0].classes()).toEqual(
      expect.arrayContaining(['vfk-table__row--selected', 'custom-selected-row', 'row-id-1']),
    )
    expect(rows[0].attributes('style')).toContain('letter-spacing: 0.02em')
    expect(rows[0].attributes('data-selected')).toBe('true')
    expect(rows[0].attributes('data-member')).toBe('Ada')
    expect(rows[1].attributes('data-selected')).toBeUndefined()
    expect(rows[1].classes()).toContain('custom-normal-row')

    const graceNameCell = rows[1].find('th')
    expect(graceNameCell.attributes('scope')).toBe('row')
    expect(graceNameCell.attributes('title')).toBe('姓名：Grace')
    expect(graceNameCell.attributes('data-row-index')).toBe('1')
    expect(graceNameCell.attributes('style')).toContain('font-style: italic')
    expect(graceNameCell.classes()).toEqual(
      expect.arrayContaining(['static-name-cell', 'is-high']),
    )

    const graceScoreCell = rows[1].find('td')
    expect(graceScoreCell.classes()).toContain('score-top')
    expect(graceScoreCell.attributes('title')).toBe('来自 cellAttrs 的提示')
    expect(graceScoreCell.attributes('data-kind')).toBe('score')

    await graceNameCell.trigger('pointerdown')
    expect(pointerCalls).toEqual(['Grace'])
  })

  it('派发 row-click、cell-click 与 cell-dblclick 事件并携带完整载荷', async () => {
    const wrapper = mount(VfkTable, {
      props: { columns, items, rowKey: 'id', selectedKeys: [2] },
    })

    const secondRow = wrapper.findAll('tbody tr')[1]
    const scoreCell = secondRow.findAll('td')[1]

    await scoreCell.trigger('click')
    const cellClickPayload = wrapper.emitted('cell-click')?.[0]?.[0] as {
      item: User
      index: number
      column: TableColumn<User>
      value: unknown
      event: MouseEvent
    }
    expect(cellClickPayload.item).toEqual(items[1])
    expect(cellClickPayload.index).toBe(1)
    expect(cellClickPayload.column.key).toBe('score')
    expect(cellClickPayload.value).toBe(98)
    expect(cellClickPayload.event).toBeInstanceOf(MouseEvent)

    const rowClickPayload = wrapper.emitted('row-click')?.[0]?.[0] as {
      item: User
      index: number
      key: string | number
      selected: boolean
      event: MouseEvent
    }
    expect(rowClickPayload.item).toEqual(items[1])
    expect(rowClickPayload.index).toBe(1)
    expect(rowClickPayload.key).toBe(2)
    expect(rowClickPayload.selected).toBe(true)
    expect(rowClickPayload.event).toBeInstanceOf(MouseEvent)

    await scoreCell.trigger('dblclick')
    const dblclickPayload = wrapper.emitted('cell-dblclick')?.[0]?.[0] as {
      item: User
      index: number
      column: TableColumn<User>
      value: unknown
      event: MouseEvent
    }
    expect(dblclickPayload.item).toEqual(items[1])
    expect(dblclickPayload.index).toBe(1)
    expect(dblclickPayload.column.key).toBe('score')
    expect(dblclickPayload.value).toBe(98)
    expect(dblclickPayload.event).toBeInstanceOf(MouseEvent)
  })
})
