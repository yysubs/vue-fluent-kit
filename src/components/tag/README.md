# VfkTag / VfkInteractionTag（标签与可交互标签）

参照 Fluent 2 Tag 规范（`@fluentui/react-tags`）实现的标签组件，样式全部基于库内 Fluent 2 Design Tokens。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **实现方式**：`@fluentui/web-components` v3 未提供标签元素，使用 Light DOM 语义结构实现；关闭按钮为原生 `<button>`。
- **区分**：`VfkTag` 用于纯展示或带关闭按钮的标签；`VfkInteractionTag` 用于可点击切换选中的筛选标签。
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/tag`

## 外观、尺寸与形状

- **外观（`appearance`）**：
  - `filled`（默认）：底色 `colorNeutralBackground3`，文字 `colorNeutralForeground2`，无描边。
  - `outline`：底色 `colorSubtleBackground`，文字 `colorNeutralForeground2`，边框 `1px solid colorNeutralStroke1`。
  - `brand`：底色 `colorBrandBackground2`，文字 `colorBrandForeground2`，无描边。
- **尺寸（`size`）**：`extra-small`（高 `20px`，字号 `fontSizeBase100`）、`small`（高 `24px`，字号 `fontSizeBase200`）、`medium`（默认，高 `32px`，字号 `fontSizeBase300`）。
- **形状（`shape`）**：`rounded`（默认，`borderRadiusMedium`）、`circular`（`borderRadiusCircular`）。
- **选中态（`selected`）**：底色 `colorBrandBackground`、文字 `colorNeutralForegroundOnBrand`、边框 `colorBrandStroke1`。`VfkInteractionTag` 的选中态参与交互切换；`VfkTag` 的选中态仅用于展示。
- **禁用态（`disabled`）**：底色 `colorNeutralBackgroundDisabled`、文字 `colorNeutralForegroundDisabled`、边框 `colorNeutralStrokeDisabled`，关闭按钮不可点击。
- **关闭按钮**：`dismissible` 为 `true` 时在文字后渲染圆形关闭按钮，图标尺寸随标签尺寸变化；悬停与按下使用当前文字色的半透明叠层，保证在三种外观与选中态上都有可见反馈。

## Vue 接口

### `VfkTag`

- **Props**：
  - `appearance?: 'filled' | 'outline' | 'brand'`（默认 `'filled'`）
  - `size?: 'extra-small' | 'small' | 'medium'`（默认 `'medium'`）
  - `shape?: 'rounded' | 'circular'`（默认 `'rounded'`）
  - `selected?: boolean`（默认 `false`，仅展示选中样式，不承载交互）
  - `dismissible?: boolean`（默认 `false`）
  - `dismissLabel?: string`（关闭按钮的无障碍名称，默认「关闭」）
  - `disabled?: boolean`（默认 `false`）
- **Emits**：
  - `dismiss: [event: MouseEvent]`（点击关闭按钮时触发）
- **Slots**：
  - `default`：标签文字
- **Expose**：`{ el }`

### `VfkInteractionTag`

- **Props**：
  - `appearance?: 'filled' | 'outline' | 'brand'`（默认 `'filled'`）
  - `size?: 'extra-small' | 'small' | 'medium'`（默认 `'medium'`）
  - `shape?: 'rounded' | 'circular'`（默认 `'rounded'`）
  - `selected?: boolean`（受控选中状态，用于 `v-model:selected`；不传时由组件内部记录点击切换结果）
  - `dismissible?: boolean`（默认 `false`）
  - `dismissLabel?: string`（关闭按钮的无障碍名称，默认「关闭」）
  - `disabled?: boolean`（默认 `false`）
- **Emits**：
  - `update:selected: [selected: boolean]`
  - `select: [selected: boolean, event: MouseEvent]`
  - `dismiss: [event: MouseEvent]`
- **Slots**：
  - `default`：标签文字
- **Expose**：`{ el, focus }`

## 可访问性与手动验证

- **可访问性**：`VfkInteractionTag` 的主区域是原生 `<button>`，通过 `aria-pressed` 表达选中状态，键盘 `Enter` / `Space` 可切换；关闭按钮独立于主按钮，避免按钮嵌套，并带可覆盖的 `aria-label`。`VfkTag` 本身不作为可点击控件暴露给读屏。按下关闭按钮不会触发选中切换。支持 `prefers-reduced-motion` 与 `forced-colors`。
- **手动验证**：预览页覆盖三种外观、三档尺寸、两种形状、选中态、关闭按钮、禁用态、可移除标签列表、筛选标签的选中/关闭联动与 `v-model:selected` 受控切换，并检查浅色/深色主题、品牌色切换与键盘焦点。
