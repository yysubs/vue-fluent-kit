# VfkProgressBar（进度条）

参照 Fluent 2 ProgressBar 规范，薄封装 `@fluentui/web-components` 的 `<fluent-progress-bar>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-progress-bar>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/progress-bar`

## Vue 接口

### `VfkProgressBar`

- **Props**：
  - `value?: number`（当前进度；不传为不确定进度，条带循环扫光）
  - `min?: number`（默认 `0`）
  - `max?: number`（默认 `100`）
  - `thickness?: 'medium' | 'large' | 'extra-large'`（默认 `'medium'`，对应 `2px` / `4px` / `8px`；设为 `'extra-large'` 时向底层 `<fluent-progress-bar>` 传入 `thickness="large"` 作为无样式表时的回落高度）
  - `shape?: 'rounded' | 'square'`（默认 `'rounded'`）
  - `validationState?: 'success' | 'warning' | 'error'`（默认不设置，使用品牌色填充）
- **CSS 变量**：
  - `--vfk-progress-bar-height`：设置于宿主或祖先节点上，可覆盖 `medium`（`2px`）/ `large`（`4px`）/ `extra-large`（`8px`）三档默认轨道高度。
- **Slots**：无
- **Expose**：`{ el }`
- **说明**：无障碍名称通过宿主上的 `aria-label` / `aria-labelledby` 传入（属性自动转发），官方元素自带 `role="progressbar"` 与 `aria-valuenow` / `aria-valuemin` / `aria-valuemax`。

## 可访问性与手动验证

- **可访问性**：保留官方 `role="progressbar"` 与数值 ARIA 属性；不确定进度不设置 `aria-valuenow`，读屏按「忙碌」处理，调用方仍需提供 `aria-label` 说明在等什么。
- **手动验证**：预览页覆盖确定/不确定进度、`min` / `max` 自定义区间、三档厚度、`--vfk-progress-bar-height` 自定义高度、两种形状、三种 `validationState` 配色，以及浅色/深色主题与品牌色切换。
