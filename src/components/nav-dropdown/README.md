# VfkNavDropdown / VfkNavDropdownItem（顶栏导航下拉）

基于 `VfkPopover` 与 `overlay-mutex` 组合的顶栏导航下拉组件，面向桌面端悬停展开、点击直达一级路由，以及触屏端首次点击展开、再次点击跳转的混合导航场景。通用约定见 [components.md](../../../docs/components.md)，变量规范见 [design-tokens.md](../../../docs/design-tokens.md)。

- **实现方式**：Light DOM 组合，`VfkNavDropdown` 封装 `VfkPopover`（自动参与同级浮层互斥），保留原生 `<a>` / `<RouterLink>` / `<button>` 语义；`VfkNavDropdownItem` 渲染下拉面板中的链接或操作项
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/nav-dropdown`

## 交互策略

- **桌面端**：指针悬停触发器时展开下拉菜单，移出触发器与菜单后延迟关闭（默认 `160ms`）；当触发器为 `<a>` 或 `<RouterLink>` 时，点击触发直达链接并收起面板。
- **触屏端（`touchFirstTapOpens`，默认 `true`）**：当触发器为可跳转链接且菜单未打开时，首次触摸点击会阻止跳转并展开菜单；菜单已展开时再次点击放行跳转并收起面板。设为 `false` 时首次点击直接跳转。
- **纯按钮触发**：未传 `href` 且未使用自定义链接插槽时，渲染 `<button type="button">`，点击切换菜单展开收起。
- **同级互斥**：通过底层 `VfkPopover` 复用 `overlay-mutex`，展开任意一个 `VfkNavDropdown` 会自动关闭其他已打开的浮层。
- **键盘导航**：触发器上按 `ArrowDown` 打开菜单并聚焦首个可用项；菜单内支持 `ArrowDown` / `ArrowUp` / `Home` / `End` 循环移动焦点并跳过禁用项；按 `Escape` 关闭并归还焦点至触发器。

## Vue 接口

### `VfkNavDropdown`

- **Props**：
  - `modelValue?: boolean`（打开状态，用于 `v-model` 双向绑定；不传时为非受控）
  - `label?: string`（默认触发器文案）
  - `href?: string`（传入后默认触发器渲染原生 `<a>`；未传时渲染 `<button type="button">`）
  - `target?: string`（链接打开目标）
  - `rel?: string`（链接关系；`target="_blank"` 且未传时默认设为 `'noopener noreferrer'`）
  - `active?: boolean`（是否标记为当前激活路由，设置 `aria-current="page"`）
  - `disabled?: boolean`（是否禁用；打开中转为禁用时自动收起）
  - `placement?: PopoverPlacement`（浮层方位，默认 `'bottom-start'`）
  - `offset?: number`（浮层与触发器间距 px，默认 `4`）
  - `hoverCloseDelay?: number`（悬停移出延迟关闭 ms，默认 `160`）
  - `touchFirstTapOpens?: boolean`（触屏首次点击链接是否先展开菜单，默认 `true`）
  - `closeOnSelect?: boolean`（点击菜单内可用项后是否自动收起，默认 `true`）
  - `teleport?: boolean`（是否挂载至 `body`，默认 `false`）
  - `surfaceClass?: PopoverSurfaceClass`（附加至浮层表面的类名）
  - `surfaceStyle?: StyleValue`（附加至浮层表面的样式）
  - `ariaLabel?: string`（下拉区域无障碍名称，未传时回退 `label`）
- **Emits**：
  - `update:modelValue: [open: boolean]`
  - `open-change: [open: boolean, event?: Event]`
  - `trigger-click: [event: MouseEvent]`（触发器放行点击时派发；触屏首次展开被拦截时不派发）
- **Slots**：
  - `trigger`：自定义触发元素（作用域 `{ open, close }`，适合直接放置 `<RouterLink>` 或原生 `<a>`；组件会自动接管点击切换与触屏首点展开，不额外包裹层以便无障碍属性直接注入触发节点）
  - `start`：默认触发器前置图标
  - `default`：下拉菜单内容（作用域 `{ close }`，推荐放置 `VfkNavDropdownItem` 或原生 `<a>`）
- **Expose**：`{ el, open, close, toggle, updatePosition, focus }`

### `VfkNavDropdownItem`

- **Props**：
  - `href?: string`（传入后渲染原生 `<a>`；禁用且带 `href` 时渲染 `role="link" aria-disabled="true"`；未传时渲染 `<button type="button">`）
  - `target?: string`
  - `rel?: string`（`target="_blank"` 且未传时默认 `'noopener noreferrer'`）
  - `active?: boolean`（设置 `aria-current="page"` 与激活态样式）
  - `disabled?: boolean`
  - `description?: string`（项标题下方的简短说明文案）
- **Emits**：`click: [event: MouseEvent]`（禁用时不派发）
- **Slots**：`start`、`default`、`description`、`end`
- **Expose**：`{ el, focus }`

## 可访问性与手动验证

- **可访问性**：触发元素自动关联 `aria-expanded` 与 `aria-controls`；面板使用 `role="region"` 并通过 `aria-label`（默认回退 `label`）提供名称；激活路由使用 `aria-current="page"`。支持 `prefers-reduced-motion` 与 `forced-colors`。
- **手动验证**：预览页覆盖顶栏多组悬停展开与同级互斥、桌面点击直达与触屏首点展开/再点跳转、自定义 `#trigger` 链接插槽、纯按钮触发、键盘方向键与 `Escape` 导航，以及浅色/深色主题与高对比度模式。
