# VfkTooltip（文字提示）

参照 Fluent 2 文字提示规范，薄封装 `@fluentui/web-components` 的 `<fluent-tooltip>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-tooltip>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/tooltip`

## Vue 接口

### `VfkTooltip`

- **Props**：
  - `text?: string`（提示文字，未传 `#content` 插槽时生效）
  - `anchor?: string`（触发元素的 `id`；不传时组件会自动为默认插槽里的第一个元素生成并注入 `id`。触发器是默认插槽里第一个元素，若使用方传入多根节点的组件或 `inheritAttrs: false` 且未透传 `id` 的组件，自动注入会失效，此时需手动传 `anchor` 或在触发元素上声明 `id`）
  - `positioning?: 'above' | 'above-start' | 'above-end' | 'below' | 'below-start' | 'below-end' | 'before' | 'before-top' | 'before-bottom' | 'after' | 'after-top' | 'after-bottom'`（默认 `'above'`）
  - `delay?: number`（悬停显示延迟，单位毫秒；聚焦时立即显示。默认 `250`）
- **Slots**：
  - `default`：触发元素（按钮、图标等），会被自动注入 `id` 作为锚点
  - `content`：富文本提示内容（优先于 `text`）
- **Expose**：`{ el, anchorId }`
- **说明**：提示通过原生 Popover 与 CSS Anchor Positioning 定位，同一页面可放多个；样式层将 `<fluent-tooltip>` 设为 `position: fixed`（视口包含块），覆盖官方宿主的 `position: absolute`，使锚定在 `position: fixed` 容器（如 `VfkFabGroup`）内与普通文档流滚动区域内的提示均稳定跟随锚点。在不支持 CSS Anchor Positioning 且未加载 `window.CSS_ANCHOR_POLYFILL` 的浏览器中自动降级为基于锚点矩形的视口定位计算，避免死循环。快速移入/移出、失焦或卸载时自动取消待执行定时器，并在关闭前检查弹出层状态；组件卸载时会自动移除锚点上的无障碍描述关联（`ariaDescribedByElements`）与事件监听。

## 可访问性与手动验证

- **可访问性**：保留官方 ARIA Tooltip 模式——锚点通过 `ariaDescribedByElements` 自动关联提示元素，提示元素带 `role="tooltip"` 与 `aria-hidden` 切换；悬停与键盘聚焦均会触发，提示可见态按 `Escape` 仅关闭自身并阻止事件穿透外层弹窗，且不移动焦点；隐藏态正常放行。
- **手动验证**：预览页覆盖四个方向（`above` / `below` / `before` / `after`）与对齐变体、纯文字与富文本内容、自定义 `anchor` 与自动注入、`delay` 差异、浅色/深色主题与品牌色切换，以及在 `VfkFabGroup` 等 `position: fixed` 容器与普通文档流中滚动页面后的悬停/聚焦定位表现。
