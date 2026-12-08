# VfkMessageBar（页面内横幅）

参照 Fluent 2 MessageBar 规范，薄封装 `@fluentui/web-components` 的 `<fluent-message-bar>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-message-bar>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/message-bar`

## Vue 接口

### `VfkMessageBar`

- **Props**：
  - `intent?: 'info' | 'success' | 'warning' | 'error'`（默认 `'info'`，仅 info 不加状态底色）
  - `layout?: 'singleline' | 'multiline'`（默认 `'singleline'`，多行时操作区换到下一行）
  - `shape?: 'rounded' | 'square'`（默认 `'rounded'`）
  - `icon?: boolean`（默认 `true`，按 `intent` 渲染内置状态图标；未传 `#icon` 插槽时生效）
  - `dismissible?: boolean`（默认 `false`，在行尾渲染内置关闭按钮）
  - `dismissLabel?: string`（关闭按钮的无障碍名称，默认 `'关闭'`）
- **Emits**：
  - `dismiss: [event: Event]`（内置关闭按钮或外部调用 `el.dismissMessageBar()` 时触发）
- **Slots**：
  - `default`：提示正文
  - `icon`：自定义前置图标（覆盖内置图标）
  - `actions`：行尾操作按钮组
  - `dismiss`：自定义关闭按钮（覆盖内置按钮）
- **Expose**：`{ el, dismiss }`（`dismiss()` 会派发底层 `dismiss` 事件并透出 Vue 事件）

## 可访问性与手动验证

- **可访问性**：官方元素在内部挂载 `role="status"`，内容变化可被读屏播报；关闭按钮带 `aria-label`，状态图标为 `aria-hidden="true"`，语义由正文文字承担。
- **手动验证**：预览页覆盖四种 `intent`、`singleline` / `multiline` 布局、`actions` 里的按钮、可关闭与自定义关闭按钮、图标开关，以及浅色/深色主题与品牌色切换。
