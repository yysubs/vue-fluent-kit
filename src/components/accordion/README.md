# VfkAccordion / VfkAccordionItem（手风琴）

参照 Fluent 2 Accordion 规范，薄封装 `@fluentui/web-components` 的 `<fluent-accordion>` 与 `<fluent-accordion-item>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-accordion>`、`<fluent-accordion-item>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/accordion`

## Vue 接口

### `VfkAccordion`

- **Props**：
  - `modelValue?: string | string[]`（展开项的 `value`，用于 `v-model` 双向绑定；`expandMode` 为 `single` 时是 `string`，为 `multi` 时是 `string[]`；不传时各项按自身 `expanded` 展开或收起）
  - `expandMode?: 'single' | 'multi'`（默认 `'multi'`；`single` 同一时间只展开一项，点击已展开的项不会收起）
- **Emits**：
  - `update:modelValue: [value: string | string[]]`
  - `change: [value: string | string[], event: Event]`
- **受控同步**：传入 `modelValue` 后，子项按 `value` 匹配结果设置展开状态，每次 `change` 后按最新 `modelValue` 再同步一次，后续新增或移除子项时也会重新同步；`multi` 模式下直接 `push` / `splice` 修改数组同样生效。折叠内容里其他元素冒泡上来的 `change` 事件不会被当成手风琴自己的变更。
- **已知限制**：官方 `@fluentui/web-components` `3.2.5` 下，在折叠内容里再嵌套 `VfkAccordion` 时，点击内层项的事件会冒泡到外层项，被外层项的点击监听一并处理（`single` 模式下外层项被收起），封装层不对此做处理。
- **Slots**：
  - `default`：放置 `VfkAccordionItem` 列表（只统计直接子级，放在折叠内容里的嵌套手风琴不会被计入）
- **Expose**：`{ el }`

### `VfkAccordionItem`

- **Props**：
  - `value: string`（必填，与 `VfkAccordion` 的 `v-model` 对应）
  - `heading?: string`（标题文案，未传 `heading` 插槽时生效）
  - `expanded?: boolean`（默认 `false`；只在 `VfkAccordion` 没有传 `modelValue` 时决定展开状态）
  - `disabled?: boolean`（默认 `false`）
  - `headingLevel?: 1 | 2 | 3 | 4 | 5 | 6`（默认 `2`，标题的 `aria-level`）
  - `size?: 'small' | 'medium' | 'large' | 'extra-large'`（标题字号；默认不设置，等同 `medium`）
  - `markerPosition?: 'start' | 'end'`（展开箭头位置；默认不设置，等同 `start`）
  - `block?: boolean`（默认 `false`，撑满父级宽度）
- **Slots**：
  - `heading`：标题内容（优先于 `heading`）
  - `default`：折叠面板内容
  - `start`：标题前的内容（如图标）
  - `marker-expanded` / `marker-collapsed`：自定义展开 / 收起箭头
- **Expose**：`{ el }`

## 可访问性与手动验证

- **可访问性**：保留官方标题区的 `role="heading"` 与 `aria-level`、按钮上的 `aria-expanded` / `aria-controls`，以及内容区 `role="region"`；`single` 模式下官方会给已展开项的按钮加 `aria-disabled="true"`。
- **手动验证**：预览页覆盖 `single` / `multi` 两种模式与 `v-model`、`heading` 与标题插槽、`start` 插槽、四档字号、箭头位置、单项禁用、自定义箭头，以及浅色/深色主题与品牌色切换。
