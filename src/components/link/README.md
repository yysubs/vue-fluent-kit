# VfkLink（文字链接）

参照 Fluent 2 Link 规范，薄封装 `@fluentui/web-components` 的 `<fluent-link>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-link>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/link`

## Vue 接口

### `VfkLink`

- **Props**：
  - `href?: string`（链接地址）
  - `target?: '_self' | '_blank' | '_parent' | '_top'`（打开位置）
  - `rel?: string`、`download?: string`、`hreflang?: string`、`type?: string`、`ping?: string`、`referrerpolicy?: string`（原生 `<a>` 属性原样转发至底层 `<fluent-link>`）
  - `appearance?: 'subtle'`（默认不设置，使用品牌色链接样式）
  - `inline?: boolean`（默认 `false`，行内链接；放在段落、标题或正文里时可跟随文字排版）
- **Slots**：
  - `default`：链接文字
  - `start`：前置图标（渲染成与文字同行的行内元素，官方链接元素本身没有具名图标插槽）
  - `end`：后置图标
- **Expose**：`{ el }`
- **说明**：
  - `<fluent-link>` 内部已通过 Shadow DOM 渲染原生 `<a part="control">`，`href`、`target`、`rel` 等属性直接写入宿主并同步到内部原生 `<a>`，状态栏地址预览、中键新标签页打开、右键菜单与行内折行均由浏览器原生提供。
  - 鼠标点击与键盘 `Enter` 激活均会以 `click` 事件向上派发，可在处理函数中调用 `preventDefault()` 取消跳转；组件不截断点击冒泡，外层父容器收到的事件 `target` 为 `<fluent-link>` 宿主。
  - `rel` 不做自动补全，需要 `noopener` 时请显式传入。

## 可访问性与手动验证

- **可访问性**：底层内部渲染原生 `<a>`（`delegatesFocus`），支持 `Tab` 聚焦、`Enter` 激活与焦点环；传入 `aria-label`、`aria-current`、`aria-describedby` 等 17 个官方支持的标准 `aria-*` 属性时，组件会自动转发为对应的 `control-aria-*` 属性至内部 `<a>`（显式传入同名 `control-aria-*` 时优先保留显式值），同时保留 `id`、`aria-hidden` 等宿主属性；仅图标链接需额外提供无障碍名称。
- **手动验证**：预览页覆盖默认与 `subtle` 外观、`inline` 行内模式、`start` / `end` 图标、`target` 与 `rel`、禁用焦点态样式，以及浅色/深色主题与品牌色切换。
