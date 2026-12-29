# VfkButton / VfkFabGroup（按钮与悬浮按钮组）

参照 Fluent 2 按钮规范，薄封装 `@fluentui/web-components` 的 `<fluent-button>`，并提供轻量的 `VfkFabGroup` 悬浮操作按钮组容器。通用约定见 [components.md](../../../docs/components.md)，变量规范见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层实现**：`VfkButton` 封装 `<fluent-button>`（`@fluentui/web-components/button.js`）；`VfkFabGroup` 为 Light DOM 定位容器（`role="group"`）
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/button`

## 外观、语义色调、形状与尺寸

- **外观（`appearance`）**：
  - `secondary`（默认）：对应未传 `appearance` 时的默认次级外观（背景 `colorNeutralBackground1`，边框 `colorNeutralStroke1`）。
  - `primary`：品牌强调按钮（背景 `colorBrandBackground`，文字 `colorNeutralForegroundOnBrand`）。
  - `outline`：透明底描边按钮（边框 `colorNeutralStroke1`）。
  - `subtle`：低强调按钮（背景 `colorSubtleBackground`，文字 `colorNeutralForeground2`）。
  - `transparent`：纯文字/图标透明按钮。
- **语义色调（`tone`）**：
  - `neutral`（默认）：沿用 `appearance` 默认中性或品牌配色。
  - `danger`：映射 Fluent 2 危险状态色 Token（`colorStatusDanger*`），可与全部 5 种 `appearance` 组合。
  - `success`：映射 Fluent 2 成功状态色 Token（`colorStatusSuccess*`），可与全部 5 种 `appearance` 组合。
- **形状（`shape`）**：`rounded`（默认，`borderRadiusMedium`）、`circular`（`borderRadiusCircular`）、`square`（`borderRadiusNone`）。
- **尺寸（`size`）**：`small`、`medium`（默认）、`large`。

## Vue 接口

### `VfkButton`

- **Props**：
  - `appearance?: 'secondary' | 'primary' | 'outline' | 'subtle' | 'transparent'`（默认 `'secondary'`）
  - `tone?: 'neutral' | 'danger' | 'success'`（默认 `'neutral'`）
  - `shape?: 'rounded' | 'circular' | 'square'`（默认 `'rounded'`）
  - `size?: 'small' | 'medium' | 'large'`（默认 `'medium'`）
  - `type?: 'button' | 'submit' | 'reset'`（默认 `'button'`；`loading` 为 `true` 时临时降级为 `'button'`，防止表单重复提交）
  - `disabled?: boolean`（默认 `false`）
  - `disabledFocusable?: boolean`（默认 `false`）
  - `loading?: boolean`（默认 `false`；渲染内联旋转指示器，设置 `aria-busy="true"` 与 `aria-disabled="true"` 并保留当前语义配色，同时阻止点击与表单提交）
  - `loadingLabel?: string`（默认 `'加载中'`；仅图标加载态且未显式传 `aria-label` / `aria-labelledby` 时作为无障碍名称）
  - `iconOnly?: boolean`（未传时当无默认插槽且存在 `start`、`end` 或 `loading` 时自动开启）
- **Emits**：
  - `click: [event: MouseEvent]`（当 `disabled`、`disabledFocusable` 或 `loading` 为 `true` 时阻止冒泡并拦截触发）
- **Slots**：
  - `default`：按钮正文内容
  - `start`：前置图标或装饰内容（映射到 `slot="start"`；`loading` 时由旋转指示器替代）
  - `end`：后置图标或装饰内容（映射到 `slot="end"`；仅图标加载态时隐藏以避免挤压）
- **Expose**：`{ el, focus, blur }`

### `VfkFabGroup`

- **Props**：
  - `position?: 'bottom-end' | 'bottom-start' | 'top-end' | 'top-start'`（默认 `'bottom-end'`）
  - `direction?: 'column' | 'row'`（默认 `'column'`）
  - `offset?: string`（同时设置横纵边距，映射至 `--vfk-fab-offset-x` / `--vfk-fab-offset-y`）
  - `offsetX?: string`（水平边距，优先于 `offset`）
  - `offsetY?: string`（垂直边距，优先于 `offset`）
  - `fixed?: boolean`（默认 `true` 使用 `position: fixed` 并避让 `safe-area-inset-*`；设为 `false` 时使用 `position: absolute` 供局部容器定位）
  - `ariaLabel?: string`（按钮组无障碍名称，默认 `'快捷操作'`）
- **CSS 变量**：`--vfk-fab-offset-x`（默认 `24px`）、`--vfk-fab-offset-y`（默认 `24px`）、`--vfk-fab-z-index`（默认 `var(--zIndexOverlay, 1000)`）
- **Slots**：`default`（放置 `VfkButton` 等悬浮操作按钮）
- **Expose**：`{ el }`

## 可访问性与手动验证

- **可访问性**：保留 `<fluent-button>` 原生键盘操作与焦点环；仅图标按钮的可访问名称由调用方通过 `aria-label` 提供（仅图标加载态下未传 `aria-label` / `aria-labelledby` 时回退 `loadingLabel`）。`loading` 状态设置 `aria-busy="true"` 与 `aria-disabled="true"`；指示器在 `prefers-reduced-motion: reduce` 下停止旋转并以虚线环呈现，高对比度下保留清晰边框。`VfkFabGroup` 使用 `role="group"` 并提供 `aria-label`，容器本身启用 `pointer-events: none` 仅允许子按钮响应交互。
- **手动验证**：预览页覆盖五种外观、危险/成功语义色调与全部外观组合、尺寸、形状、禁用、`disabledFocusable`、异步加载态与仅图标加载态、局部容器内 `VfkFabGroup` 四角与横纵排列切换，以及浅色/深色主题、品牌色切换、高对比度、减弱动画与键盘焦点。
