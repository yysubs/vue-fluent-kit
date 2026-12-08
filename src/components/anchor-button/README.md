# VfkAnchorButton（链接按钮）

参照 Fluent 2 AnchorButton 规范，薄封装 `@fluentui/web-components` 的 `<fluent-anchor-button>`，外观为按钮、语义为链接。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-anchor-button>`（`@fluentui/web-components/anchor-button.js`）
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/anchor-button`

## Vue 接口

### `VfkAnchorButton`

- **Props**：
  - `href?: string`（链接地址；不传时不跳转，仅作为普通按钮触发 `click`）
  - `target?: '_self' | '_blank' | '_parent' | '_top'`（打开位置）
  - `rel?: string`、`download?: string`、`hreflang?: string`、`type?: string`、`ping?: string`、`referrerpolicy?: ReferrerPolicy`（与原生 `<a>` 同名属性一致，透传到官方元素内部的代理链接）
  - `appearance?: 'secondary' | 'primary' | 'outline' | 'subtle' | 'transparent'`（默认 `'secondary'`，对应官方默认样式）
  - `shape?: 'rounded' | 'circular' | 'square'`（默认 `'rounded'`）
  - `size?: 'small' | 'medium' | 'large'`（默认 `'medium'`）
  - `iconOnly?: boolean`（未传时当无默认插槽且存在 `start` 或 `end` 插槽自动开启）
- **Emits**：
  - `click: [event: MouseEvent]`（鼠标点击与键盘 Enter 激活各触发一次；`Ctrl` / `Meta` + 点击由官方改为新窗口打开，同样触发）
- **Slots**：
  - `default`：按钮正文内容
  - `start`：前置图标或装饰内容（映射到 `slot="start"`）
  - `end`：后置图标或装饰内容（映射到 `slot="end"`）
- **Expose**：`{ el, focus, blur }`
- **说明**：
  - 官方元素未提供 `disabled` 与 `disabledFocusable`，需要禁用态时改用 `VfkButton`。
  - 官方元素在派发 `click` 之前已执行跳转，`preventDefault()` 无法取消导航；需要拦截跳转时不要传 `href`，改为在 `click` 中自行处理。
  - 官方元素自带 `role="link"` 与 `tabindex="0"`。

## 可访问性与手动验证

- **可访问性**：保留官方 `role="link"`、Enter 键激活与焦点环；仅图标按钮的可访问名称由调用方通过 `aria-label` 提供；`target="_blank"` 时建议同时传入 `rel="noopener noreferrer"`。
- **手动验证**：预览页覆盖五种外观、三种尺寸与形状、带前后置图标、仅图标模式、`target="_blank"`，并检查浅色/深色主题、品牌色切换与键盘焦点。
