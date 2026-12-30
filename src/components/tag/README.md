# VfkTag / VfkInteractionTag / VfkTagGroup（标签、可交互标签与标签组）

参照 Fluent 2 Tag 规范（`@fluentui/react-tags`）实现的标签组件，样式全部基于库内 Fluent 2 Design Tokens。通用约定见 [components.md](../../../docs/components.md)，变量规范见 [design-tokens.md](../../../docs/design-tokens.md)。

- **实现方式**：`@fluentui/web-components` v3 未提供标签元素，使用 Light DOM 语义结构实现；关闭按钮为原生 `<button>`。
- **区分**：`VfkTag` 用于纯展示或带关闭按钮的标签；`VfkInteractionTag` 用于可点击切换选中的筛选标签；`VfkTagGroup` 为一组 `VfkInteractionTag` 提供单选/多选 `v-model` 编排、键盘方向键导航与分段轨道外观。
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/tag`

## 外观、尺寸与形状

- **外观（`appearance`）**：
  - `filled`（默认）：底色 `colorNeutralBackground3`，文字 `colorNeutralForeground2`，无描边。
  - `outline`：底色 `colorSubtleBackground`，文字 `colorNeutralForeground2`，边框 `1px solid colorNeutralStroke1`。
  - `brand`：底色 `colorBrandBackground2`，文字 `colorBrandForeground2`，无描边。
- **尺寸（`size`）**：`extra-small`（高 `20px`，字号 `fontSizeBase100`）、`small`（高 `24px`，字号 `fontSizeBase200`）、`medium`（默认，高 `32px`，字号 `fontSizeBase300`）。
- **形状（`shape`）**：`rounded`（默认，`borderRadiusMedium`）、`circular`（`borderRadiusCircular`）。
- **选中态（`selected` 与 `selectedStyle`）**：
  - `filled`（默认）：底色 `colorBrandBackground`、文字 `colorNeutralForegroundOnBrand`、边框 `colorBrandStroke1`（`VfkTagGroup` 为 `segmented` 时使用浅色浮起胶囊样式）。
  - `tint-outline`：底色 `colorBrandBackground2`、文字 `colorBrandForeground2`、边框 `colorBrandStroke1` 并加粗字重（`fontWeightSemibold`）。
  - `VfkInteractionTag` 的选中态参与交互切换；`VfkTag` 的选中态仅用于展示。
- **计数/附加区域（`#aside`）**：文字右侧可选附加计数或短标，默认启用 `tabular-nums` 等宽数字。
- **禁用态（`disabled`）**：底色 `colorNeutralBackgroundDisabled`、文字 `colorNeutralForegroundDisabled`、边框 `colorNeutralStrokeDisabled`，关闭按钮不可点击。
- **关闭按钮**：`dismissible` 为 `true` 时在文字后渲染圆形关闭按钮，图标尺寸随标签尺寸变化；悬停与按下使用当前文字色的半透明叠层，保证在三种外观与选中态上都有可见反馈。

## Vue 接口

### `VfkTag`

- **Props**：
  - `appearance?: 'filled' | 'outline' | 'brand'`（默认 `'filled'`）
  - `size?: 'extra-small' | 'small' | 'medium'`（默认 `'medium'`）
  - `shape?: 'rounded' | 'circular'`（默认 `'rounded'`）
  - `selected?: boolean`（默认 `false`，仅展示选中样式，不承载交互）
  - `selectedStyle?: 'filled' | 'tint-outline'`（默认 `'filled'`）
  - `dismissible?: boolean`（默认 `false`）
  - `dismissLabel?: string`（关闭按钮的无障碍名称，默认「关闭」）
  - `disabled?: boolean`（默认 `false`）
- **Emits**：
  - `dismiss: [event: MouseEvent]`（点击关闭按钮时触发）
- **Slots**：
  - `default`：标签文字
  - `aside`：标签右侧计数或附加信息
- **Expose**：`{ el }`

### `VfkInteractionTag`

- **Props**：
  - `value?: string`（在 `VfkTagGroup` 内用于组级选中标识；传入且位于组内时由组接管选中状态）
  - `appearance?: 'filled' | 'outline' | 'brand'`（未传时继承 `VfkTagGroup`，独立使用默认 `'filled'`）
  - `size?: 'extra-small' | 'small' | 'medium'`（未传时继承 `VfkTagGroup`，独立使用默认 `'medium'`）
  - `shape?: 'rounded' | 'circular'`（未传时继承 `VfkTagGroup`，独立使用默认 `'rounded'`）
  - `selected?: boolean`（受控选中状态，用于 `v-model:selected`；不传时由组件内部记录点击切换结果）
  - `selectedStyle?: 'filled' | 'tint-outline'`（未传时继承 `VfkTagGroup`，独立使用默认 `'filled'`）
  - `dismissible?: boolean`（默认 `false`）
  - `dismissLabel?: string`（关闭按钮的无障碍名称，默认「关闭」）
  - `disabled?: boolean`（默认 `false`；组禁用时一并禁用）
- **Emits**：
  - `update:selected: [selected: boolean]`
  - `select: [selected: boolean, event: MouseEvent]`
  - `dismiss: [event: MouseEvent]`
- **Slots**：
  - `default`：标签文字
  - `aside`：主按钮内右侧计数或附加信息
- **Expose**：`{ el, focus }`

### `VfkTagGroup`

- **Props**：
  - `modelValue?: string | string[]`（用于 `v-model` 双向绑定；单选为字符串，多选为字符串数组）
  - `multiple?: boolean`（默认 `false`；为 `true` 时开启多选模式）
  - `allowDeselect?: boolean`（默认 `false`；单选模式下是否允许再次点击当前选中项清空为空字符串 `''`）
  - `variant?: 'chips' | 'segmented'`（默认 `'chips'`；`'segmented'` 渲染分段轨道容器）
  - `appearance?: 'filled' | 'outline' | 'brand'`（默认不显式覆盖，子项按自身或默认 `'filled'` 渲染）
  - `selectedStyle?: 'filled' | 'tint-outline'`（默认 `'filled'`，可被子项覆盖）
  - `size?: 'extra-small' | 'small' | 'medium'`（默认 `'medium'`，可被子项覆盖）
  - `shape?: 'rounded' | 'circular'`（默认 `'rounded'`，可被子项覆盖）
  - `disabled?: boolean`（默认 `false`）
  - `ariaLabel?: string`（标签组无障碍名称）
- **Emits**：
  - `update:modelValue: [value: string | string[]]`
  - `change: [value: string | string[], event: Event]`
- **Slots**：
  - `default`：放置一组带 `value` 的 `VfkInteractionTag`
- **Expose**：`{ el, focus }`

## 可访问性与手动验证

- **可访问性**：独立 `VfkInteractionTag` 与多选 `VfkTagGroup`（`role="group"`）的主区域是原生 `<button>`，通过 `aria-pressed` 表达选中状态；单选 `VfkTagGroup` 使用 `role="radiogroup"` 与子项 `role="radio"` / `aria-checked`，维护 roving tabindex 并支持方向键（兼容 RTL）及 `Home` / `End` 跳转。关闭按钮独立于主按钮，避免按钮嵌套，并带可覆盖的 `aria-label`。`VfkTag` 本身不作为可点击控件暴露给读屏。支持 `prefers-reduced-motion` 与 `forced-colors`。
- **手动验证**：预览页覆盖三种外观、三档尺寸、两种形状、实底与浅底描边选中态、`#aside` 计数槽、关闭按钮、禁用态、`VfkTagGroup` 多选筛选芯片组与单选分段切换器，并检查浅色/深色主题、品牌色切换、高对比度与键盘方向键导航。
