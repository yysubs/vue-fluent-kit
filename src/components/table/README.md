# VfkTable（表格）

参照 Fluent 2 Table 的视觉规范，在 `@fluentui/web-components` v3 未提供表格自定义元素的前提下，使用原生 `<table>` 语义与库内 Design Tokens 自研。当前版本为配置式基础表格：列定义驱动表头与单元格，支持三档尺寸、排序、行悬停与选中外观；多选与键盘网格导航后续补充。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **实现方式**：Light DOM 自研，`VfkTable` 根据 `columns` 与 `items` 渲染原生表格结构
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/table`

## 外观与尺寸

- **尺寸（`size`）**：
  - `medium`（默认）：行高 `44px`，表头与单元格字号 `fontSizeBase300`。
  - `small`：行高 `34px`，字号 `fontSizeBase300`。
  - `extra-small`：行高 `24px`，字号 `fontSizeBase200`；表头保留 `32px` 最小高度以容纳排序按钮。
- **表头**：底色 `colorNeutralBackground1`，文字 `colorNeutralForeground1`、`fontWeightSemibold`；底部描边 `1px solid colorNeutralStroke2`，与表体行一致。
- **单元格**：左右内边距 `spacingHorizontalS`（`8px`），垂直居中，底部 `1px solid colorNeutralStroke2`；默认文字色 `colorNeutralForeground1`。
- **行状态**：悬停底色 `colorSubtleBackgroundHover`，按下 `colorSubtleBackgroundPressed`；选中行按 `selectedAppearance` 使用 `colorSubtleBackgroundSelected`（`neutral`，默认）或 `colorBrandBackground2`（`brand`，悬停时 `colorBrandBackground2Hover`），同时输出 `data-selected="true"`。
- **排序表头**：可排序列的 `<th>` 内嵌一个占满单元格的原生按钮，最小高度 `32px`；悬停底色 `colorSubtleBackgroundHover`，按下 `colorSubtleBackgroundPressed`，键盘焦点使用 `colorStrokeFocus2`。点击在 `ascending` / `descending` 之间切换，当前排序列的 `<th>` 设置 `aria-sort` 并展示方向箭头。
- **吸顶表头（`stickyHeader`）**：表头 `position: sticky`；配合 `maxHeight` 给根滚动容器设置高度上限后生效，额外包一层滚动容器不会生效。
- **滚动**：根节点是滚动容器，列总宽超出时横向滚动；设置 `maxHeight` 后表格在容器内纵向滚动。
- **空数据**：`items` 为空时渲染整行空状态，默认文案「暂无数据」，可用 `#empty` 插槽覆盖。
- **动效与高对比度**：行与排序按钮的背景过渡遵循 `prefers-reduced-motion`；强制颜色模式下选中行使用 `Highlight` 描边。

## Vue 接口

### `VfkTable`

- **Props**：
  - `columns: TableColumn<T>[]`（列定义，必填）
  - `items: T[]`（行数据，必填）
  - `rowKey?: string | ((item: T, index: number) => string | number)`（行唯一键：字段名或取值函数；缺省依次尝试字段 `id` 与行索引）
  - `size?: 'medium' | 'small' | 'extra-small'`（默认 `'medium'`）
  - `sort?: TableSort`（受控排序状态，传入后由父级维护）
  - `defaultSort?: TableSort`（非受控初始排序状态）
  - `manualSort?: boolean`（默认 `false`；为 `true` 时只更新排序状态并派发事件，不改动 `items` 顺序）
  - `sortComparator?: (a: T, b: T, column: TableColumn<T>) => number`（自定义比较函数；缺省按数字、日期、字符串本地化规则比较）
  - `selectedKeys?: (string | number)[]`（以视觉选中态展示的行键；当前版本不提供选择控件与键盘网格导航）
  - `selectedAppearance?: 'neutral' | 'brand'`（默认 `'neutral'`）
  - `stickyHeader?: boolean`（默认 `false`；配合 `maxHeight` 使用）
  - `maxHeight?: string`（根滚动容器的最大高度，如 `'320px'`；设置后表格在容器内纵向滚动）
  - `emptyText?: string`（默认 `'暂无数据'`）
  - `ariaLabel?: string`（表格无障碍名称，输出到 `<table aria-label>`）
  - `caption?: string`（表格标题，输出为可见的 `<caption>`）
- **Emits**：
  - `update:sort: [sort: TableSort]`
  - `sort-change: [sort: TableSort, event: Event]`
- **Slots**：
  - `cell-<key>`：自定义对应列的单元格内容，插槽参数 `{ item, index, column, value }`
  - `header-<key>`：自定义对应列的表头内容，插槽参数 `{ column }`
  - `empty`：空数据内容，插槽参数 `{ columns }`
- **Expose**：`{ el, table }`（`el` 为外层滚动容器，`table` 为原生 `<table>` 元素）
- **属性透传**：`class`、`style` 等属性透传到根节点（滚动容器）。

### 类型

```ts
interface TableColumn<T> {
  key: string // 取值字段，同时决定单元格插槽名
  title: string // 列头文案
  width?: string // 列宽，如 '160px' / '20%'
  minWidth?: string // 列最小宽度
  align?: 'start' | 'center' | 'end'
  sortable?: boolean
  formatter?: (value: unknown, item: T, index: number) => string
}

interface TableSort {
  column: string
  direction: 'ascending' | 'descending'
}
```

## 排序行为

- 点击可排序表头时，从未排序进入 `ascending`；同一列再次点击在 `ascending` / `descending` 之间切换，不回到未排序状态。
- 未传 `sort` 时为非受控模式，排序状态由组件内部维护；传入 `sort` 后为受控模式，点击只派发 `update:sort` 与 `sort-change`，显示顺序由父级传入的 `sort` 与 `items` 决定。
- 默认对 `items` 做稳定排序；服务端排序或父级已自行排序时开启 `manualSort`，组件只报告状态。
- 默认比较规则：数字按数值、`Date` 按时间、其余按 `String().localeCompare` 的数字感知规则；空值（`null`、`undefined`、`NaN` 与无效 `Date`）统一按缺失值比较，升序时排在前面。

## 组合示例

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VfkTable, type TableColumn, type TableSort } from '@yysubs/vue-fluent-kit/table'

interface User {
  id: number
  name: string
  score: number
}

const columns: TableColumn<User>[] = [
  { key: 'name', title: '姓名', sortable: true },
  { key: 'score', title: '得分', align: 'end', sortable: true, width: '96px' },
]

const users = ref<User[]>([
  { id: 1, name: 'Ada', score: 92 },
  { id: 2, name: 'Grace', score: 98 },
])
const sort = ref<TableSort>({ column: 'score', direction: 'descending' })
</script>

<template>
  <VfkTable v-model:sort="sort" :columns="columns" :items="users" row-key="id" />
</template>
```

## 可访问性

- 使用原生 `<table>`、`<thead>`、`<tbody>`、`<th scope="col">` 与 `<td>` 结构，保留表格语义。
- 可排序表头在 `<th>` 上输出 `aria-sort`（当前排序列为 `ascending` / `descending`，其余可排序列为 `none`）；排序按钮为原生 `<button>`，可用 `Enter` / `Space` 触发。
- 通过 `ariaLabel` 或 `caption` 提供表格名称；`caption` 会同时作为可见标题显示。
- 选中行通过背景色与 `data-selected="true"` 表达；当前版本不在原生表格行上声明 `aria-selected`，多选控件与方向键网格导航在后续版本补充。

## 手动验证

- 预览页覆盖 `medium` / `small` / `extra-small` 三档尺寸、点击表头排序与重置、`brand` / `neutral` 选中行、空状态与吸顶表头，并检查浅色/深色主题、品牌色切换、高对比度与降级动效。
