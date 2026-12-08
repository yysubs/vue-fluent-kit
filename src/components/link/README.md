# VfkLink（文字链接）

参照 Fluent 2 Link 规范，薄封装 `@fluentui/web-components` 的 `<fluent-link>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-link>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/link`

## Vue 接口

### `VfkLink`

- **Props**：
  - `href?: string`（链接地址）
  - `target?: '_self' | '_blank' | '_parent' | '_top'`（打开位置）
  - `rel?: string`、`download?: string`、`hreflang?: string`、`type?: string`、`ping?: string`、`referrerpolicy?: string`（原生 `<a>` 属性透传）
  - `appearance?: 'subtle'`（默认不设置，使用品牌色链接样式）
  - `inline?: boolean`（默认 `false`，行内链接；放在段落、标题或正文里时可跟随文字排版）
- **Slots**：
  - `default`：链接文字
  - `start`：前置图标（渲染成与文字同行的行内元素，官方链接元素本身没有具名图标插槽）
  - `end`：后置图标
- **Expose**：`{ el }`
- **说明**：
  - `<fluent-link>` 本身不是原生 `<a>`，当传入 `href` 时，组件把内容放进一个带完整原生属性的 `<a>`（`.vfk-link__anchor`，`tabindex="-1"`），`href`、`target`、`rel` 等 URL 属性只写入这个原生元素。状态栏地址预览、滚轮中键打开新标签页、右键菜单里的「在新标签页打开 / 复制链接地址」以及鼠标划选文字、跨行行内链接的精确热区都由这个原生元素提供。
  - 宿主 `<fluent-link>` 传入 `href` 时会绑定一个空值 `href` 属性：官方元素只在自身带非空 `href` 时才对冒泡到它的点击再通过内部代理锚点导航一次，空值属性既保住官方链接配色等样式（官方对无 `href` 属性的宿主会退化为继承文字颜色），又让导航只由原生 `<a>` 处理一次。宿主上的 `href` 属性值因此是空字符串，真实地址以内部 `<a>` 为准。
  - 鼠标点击与键盘 `Enter` 激活均会以 `click` 事件透出，可在处理函数里调用 `preventDefault()` 取消跳转。组件不截断点击冒泡，外层父容器的原生 `@click` 事件委托与全局埋点可以正常捕获；外层收到的事件 `target` 是内部原生 `<a>`（未传 `href` 时为组件宿主），事件委托可按 `closest('a')` 判断。
  - `rel` 不做自动补全，需要 `noopener` 时请显式传入。

## 可访问性与手动验证

- **可访问性**：官方在内部挂 `role="link"`，支持 `Tab` 聚焦与 `Enter` 激活，并带焦点环；仅图标链接需要额外提供 `aria-label`。
- **手动验证**：预览页覆盖默认与 `subtle` 外观、`inline` 行内模式、`start` / `end` 图标、`target` 与 `rel`、禁用焦点态样式，以及浅色/深色主题与品牌色切换。
