# VfkRadioGroup / VfkRadio（单选组）

参照 Fluent 2 单选组规范，薄封装 `@fluentui/web-components` 的 `<fluent-radio-group>` 与 `<fluent-radio>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-radio-group>`、`<fluent-radio>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/radio`

## Vue 接口

### `VfkRadioGroup`

- **Props**：
  - `modelValue?: string`（当前选中项值，用于 `v-model` 双向绑定）
  - `appearance?: 'default' | 'segmented'`（默认 `'default'`，`segmented` 为分段按钮外观，见下方「外观」）
  - `orientation?: 'vertical' | 'horizontal'`（未传时随外观取值：`default` 为 `vertical`，`segmented` 为 `horizontal`）
  - `disabled?: boolean`（默认 `false`，禁用整个单选组）
  - `required?: boolean`（默认 `false`）
  - `name?: string`（表单字段名，自动同步给子级 `VfkRadio`）
- **Emits**：
  - `update:modelValue: [value: string]`
  - `change: [value: string, event: Event]`
- **受控同步**：通过 `provide/inject` 将 `modelValue`、`appearance`、`disabled` 与 `name` 同步给子级 `VfkRadio`；禁用态下忽略变更；受控模式下若父级未更新 `modelValue`，会在下一轮微任务恢复选中状态。
- **非受控回退**：未传 `modelValue` 时组件内部记录当前选中值，`change` 事件照常抛出，分段外观同样能显示选中高亮；推荐仍用 `v-model` 明确选中态。
- **Slots**：
  - `default`：放置 `VfkRadio` 列表
- **Expose**：`{ el, focus, blur }`

### `VfkRadio`

- **Props**：
  - `value: string`（必填，与 `VfkRadioGroup` 的 `modelValue` 匹配）
  - `label?: string`（选项标签文案，未传默认插槽时生效）
  - `disabled?: boolean`（默认 `false`）
  - `id?: string`（未传时通过 `useId()` 自动生成）
- **Slots**：
  - `default`：选项标签内容（优先于 `label` 属性）
- **Expose**：`{ el, focus, blur }`
- **属性透传**：关闭默认继承（`inheritAttrs: false`），`class` 与 `style` 挂在外层 `.vfk-radio`，其余原生属性与 `aria-*` 透传给 `<fluent-radio>`。

## 外观

`appearance` 控制整组外观，通过 `provide/inject` 同步给子级 `VfkRadio`。

### `default`（默认）

官方圆形单选框加右侧标签，尺寸、颜色、悬停与按下态全部由 `<fluent-radio>` 自身提供，本库只负责外层排列与标签样式。

### `segmented`（分段按钮）

一组等高的分段按钮拼成一条轨道，选中项以表面色高亮，常见于互斥视图切换。

- **轨道**：底色 `colorNeutralBackground3`，圆角 `borderRadiusMedium`，内边距与分段间距均为 `spacingHorizontalXXS`（`2px`）；`orientation="horizontal"` 时行向排列，`vertical` 时列向堆叠。
- **分段**：最小高度 `32px`（`spacingVerticalSNudge` ×2 加 `lineHeightBase300`），水平内边距 `spacingHorizontalM`（`12px`），圆角 `borderRadiusSmall`，排版 `body1`；分段采用 `flex: 1 1 auto`，轨道宽度由内容决定时按内容分配，轨道被外部宽度撑满时在内容宽度基础上等分剩余空间。
- **未选中**：文字 `colorNeutralForeground2`，背景透明；悬停底色 `colorNeutralBackground3Hover`，按下 `colorNeutralBackground3Pressed`。
- **选中**：底色 `colorNeutralBackground1`，文字 `colorNeutralForeground1` 且字重 `fontWeightSemibold`，叠加 `shadow2`；悬停 `colorNeutralBackground1Hover`，按下 `colorNeutralBackground1Pressed`。
- **焦点**：只在键盘聚焦时出现 `strokeWidthThick`（`2px`）的 `colorStrokeFocus2` 圆环，向内偏移 `strokeWidthThin`，由外层分段绘制。
- **禁用**：单选项禁用与整组禁用都使用 `colorNeutralForegroundDisabled`，不响应悬停与按下；选中分段保留表面色与阴影。
- **选中色**：保持中性表面色，不跟品牌色变化；需要品牌色选中态时按需覆盖上述 token。

实现方式：分段外观仍然使用 `<fluent-radio>`，官方 `role="radio"`、方向键导航、表单参与与 `change` 事件都保持不变；圆形指示器通过官方 `::part(checked-indicator)` 隐藏，`<fluent-radio>` 宿主按无障碍隐藏写法收成 1px 并保留可聚焦状态，点击由 `<label for>` 触发，选中与焦点态由外层 `.vfk-radio--segmented` 表达。按钮化样式全部落在 Light DOM，不修改 `shadowRoot`。

## 可访问性与手动验证

- **可访问性**：保留官方 `role="radiogroup"` / `role="radio"`、方向键切换与 `focusgroup` 焦点管理，标签通过 `for` 与 `id` 绑定。分段外观下可聚焦元素仍是 `role="radio"` 的原生宿主，读屏名称来自关联标签，焦点环画在外层分段上；建议给分组传 `aria-label` 说明这组选项的用途。
- **手动验证**：预览页覆盖垂直/水平排列、受控 `v-model` 切换、单选项禁用、整体禁用以及浅色/深色主题、品牌色切换与方向键导航；分段外观额外覆盖外观切换、水平/垂直排列、选中/悬停/按下/键盘焦点、单项与整组禁用、固定宽度轨道下的等分宽度，以及深浅色主题下的对比度。
