# VfkSelect / VfkOption（下拉选择）

参照 Fluent 2 下拉选择规范，薄封装 `@fluentui/web-components` 的 `<fluent-dropdown>`（`type="dropdown"`）、`<fluent-listbox>` 与 `<fluent-option>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-dropdown>`、`<fluent-listbox>`、`<fluent-option>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/select`

## 外观与尺寸

- **外观（`appearance`）**：
  - `outline`（默认）：对应 `<fluent-dropdown>` 未传 `appearance` 时的默认描边外观。
  - `transparent`：透明背景底边样式。
  - `filled-darker`：较深中性填充背景（`colorNeutralBackground3`）。
  - `filled-lighter`：浅中性填充背景（`colorNeutralBackground1`）。
- **尺寸（`size`）**：`small`、`medium`（默认）、`large`。

## Vue 接口

### `VfkSelect`

- **Props**：
  - `modelValue?: SelectModelValue<TMultiple>`（采用 Vue 3.5 泛型组件，单选默认推演为 `string`，`multiple` 为 `true` 时推演为 `string[]`，动态布尔推演为 `string | string[]`，向后兼容既有单选调用方）
  - `multiple?: TMultiple`（默认 `false`，开启后绑定为原生 `<fluent-dropdown multiple>`，列表项自动呈现 Fluent 2 复选框指示器，点击选项保持列表展开，触发器按官方 `Intl.ListFormat` 格式化已选文案）
  - `appearance?: 'outline' | 'transparent' | 'filled-darker' | 'filled-lighter'`（默认 `'outline'`）
  - `size?: 'small' | 'medium' | 'large'`（默认 `'medium'`）
  - `placeholder?: string`
  - `disabled?: boolean`（默认 `false`）
  - `required?: boolean`（默认 `false`）
  - `name?: string`
- **Emits**：
  - `update:modelValue: [value: SelectModelValue<TMultiple>]`
  - `change: [value: SelectModelValue<TMultiple>, event: Event]`
- **受控同步**：通过 `provide/inject` 与子级 `VfkOption` 联动同步选中态；多选模式直接同步各选项 `selected` 属性；动态切换 `multiple`（包含从 `true` 切回 `false`）均会在异步微任务后复核，避免 `<fluent-listbox>` 切换 `multiple` 时重置选中态；禁用态下忽略变更；受控模式下若父级未更新 `modelValue`，会在下一轮微任务恢复选中项。
- **Slots**：
  - `default`：放置 `VfkOption` 列表（内部自动包裹在 `<fluent-listbox>` 中）
  - `indicator`：自定义右侧展开箭头图标（映射到 `slot="indicator"`）
- **Expose**：`{ el, focus, blur }`

### `VfkOption`

- **Props**：
  - `value: string`（必填，与 `VfkSelect` 的 `modelValue` 匹配）
  - `disabled?: boolean`（默认 `false`）
  - `text?: string`（含描述或图标时覆盖触发器展示文案）
- **Slots**：
  - `default`：选项主文案
  - `start`：选项前置图标或装饰内容（映射到 `slot="start"`）
  - `description`：选项副标题描述（映射到 `slot="description"`）
  - `checkedIndicator`：自定义选中勾选图标（映射到 `slot="checked-indicator"`）
- **Expose**：`{ el }`

## 样式与浮层互斥

- **聚焦样式收敛**：移除官方 `<fluent-dropdown>` 在 `:focus-within` 下与底部品牌聚焦线重叠的冗余外圈粗聚焦框（保留下拉选项键盘导航的 `active` 轮廓与 `@media (forced-colors: active)` 高对比度聚焦指示），与 `VfkInput` 视觉保持一致。
- **顶层浮层互斥**：展开时自动关闭非祖先的已打开 `VfkPopover` 以及其他下拉浮层；嵌套在 `VfkPopover` 内部的下拉框不会误关祖先浮层。

## 可访问性与手动验证

- **可访问性**：保留官方 ARIA `combobox` / `listbox` / `option` 角色、`aria-multiselectable` 多选语义、键盘上下键导航、字符快速定位、`Enter` 选中与 `Escape` 收起行为，深浅色主题下展开面板清晰可读。收起态按 `Enter` 会阻止原生 `<button>` 合成 `click` 以保持列表展开；展开态按 `Enter` 确认选中（单选稳定收起、多选保持展开），并在弹出态切换时同步更新触发按钮的 `aria-expanded` 属性。列表展开态按 `Escape` 收起列表并阻止穿透外层弹窗，关闭态正常放行。
- **手动验证**：预览页覆盖四种外观、三种尺寸、多选模式（复选框指示器与摘要显示）、占位文字、带描述与图标选项、禁用选项、整体禁用、受控 `v-model` 双向绑定，并检查浅色/深色主题、品牌色切换与键盘操作。
