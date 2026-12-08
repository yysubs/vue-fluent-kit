# VfkLabel（标签）

参照 Fluent 2 Label 规范，薄封装 `@fluentui/web-components` 的 `<fluent-label>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-label>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/label`

## Vue 接口

### `VfkLabel`

- **Props**：
  - `size?: 'small' | 'medium' | 'large'`（默认沿用官方 `medium` 的排版刻度）
  - `weight?: 'regular' | 'semibold'`（默认 `'regular'`）
  - `required?: boolean`（默认 `false`，行尾自动追加红色必填星号）
  - `disabled?: boolean`（默认 `false`，用于关联控件被禁用时的置灰样式）
- **Slots**：
  - `default`：标签文字
- **Expose**：`{ el }`
- **说明**：官方元素不实现 `for` 关联，需要把标签绑定到控件时，请使用 `VfkField` 的 `label` 属性，或把 `VfkLabel` 放进控件自身的 `label` 插槽。

## 可访问性与手动验证

- **可访问性**：元素本身不带 `label` 语义，星号为 `aria-hidden="true"`；`required` 只负责视觉提示，必填语义仍需由控件的 `required` 属性承担。
- **手动验证**：预览页覆盖三档 `size`、两种 `weight`、`required` 星号、`disabled` 置灰，以及与 `VfkField` / 表单控件组合时的对齐，浅色/深色主题与品牌色切换。
