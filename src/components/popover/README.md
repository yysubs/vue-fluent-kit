# VfkPopover（气泡卡片）

参照 Fluent 2 Popover 规范（`@fluentui/react-popover` 的 `Popover` / `PopoverTrigger` / `PopoverSurface`）实现的气泡卡片。`@fluentui/web-components` v3 未提供对应自定义元素，使用 Light DOM 结构与库内 Fluent 2 Design Tokens 自研。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **实现方式**：Light DOM；触发元素外层包裹定位锚点，浮层使用 `position: fixed` 贴靠锚点，空间不足时自动翻转
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/popover`

## 外观与尺寸

- **外观（`appearance`）**：`normal`（默认，底色 `colorNeutralBackground1`，文字 `colorNeutralForeground1`）、`inverted`（底色 `colorNeutralBackgroundInverted`，文字 `colorNeutralForegroundInverted`）、`brand`（底色 `colorBrandBackground`，文字 `colorNeutralForegroundOnBrand`）。
- **尺寸（`size`）**：`small`（内边距 `12px`）、`medium`（默认，内边距 `16px`）、`large`（内边距 `20px`），圆角 `borderRadiusMedium`，层级 `zIndexPopup`；阴影取 `shadow16` 的投影值，并用 `filter: drop-shadow` 绘制，让箭头轮廓与浮层一起投影。
- **箭头（`withArrow`）**：默认关闭；开启后在浮层靠近触发元素的一侧渲染 `8×8px` 旋转方块，颜色跟随外观，位置对齐触发元素中心并限制在浮层范围内。
- **宽度**：浮层宽度随内容自适应，最大不超过视口宽度减 `16px`。

## 定位

- **方位（`placement`）**：`top` / `top-start` / `top-end` / `bottom` / `bottom-start` / `bottom-end` / `start` / `end`，默认 `bottom-start`；`start` / `end` 按触发元素所在书写方向解析（RTL 下自动互换），`-start` / `-end` 表示与触发元素的对齐一侧。
- **翻转与贴边**：首选方位空间不足时翻到相反方位；浮层与视口四边保持 `8px` 留白，超出时沿交叉轴收敛，箭头同步偏移。
- **间距（`offset`）**：浮层与触发元素的基础间距，默认 `4px`；开启 `withArrow` 时额外留出 `8px` 箭头空间。
- **跟随更新**：打开期间监听窗口尺寸、任意容器滚动、锚点与浮层尺寸变化，实时重新定位。
- **挂载位置（`teleport`）**：默认 `false`，浮层渲染在组件内部；开启后挂载到 `body`，用于突破 `overflow: hidden` 与 `transform` 祖先的裁剪，但会脱离局部主题容器并失去继承的主题变量。

## 交互与受控

- **打开与关闭**：默认点击触发元素切换（可通过 `openOnClick` 关闭点击切换，仅保留悬停或受控触发）；`openOnHover` 为 `true` 时悬停打开、移出 `hoverCloseDelay`（默认 `200ms`）后关闭（焦点仍在浮层内时保持打开，焦点移出后按同样规则收起）；`closeOnOutsideClick` 点击浮层与触发元素之外关闭；`closeOnEscape` 按后开先关顺序仅关闭当前最顶层浮层，把焦点还给触发元素，并阻止事件继续冒泡穿透外层弹窗。浮层内部控件优先消费 `Escape`；输入法组合态与已被内部控件消费的事件不触发关闭。
- **受控与非受控**：传入 `modelValue` 时以父级状态为准，通过 `v-model` 双向绑定；未传入时组件内部维护状态。
- **关闭入口**：`content` 插槽作用域提供 `close()`，浮层内的操作按钮可直接关闭。
- **顶层浮层互斥**：打开时自动关闭非祖先/非后代的已打开 `VfkSelect`、`VfkCombobox` 与同级 `VfkPopover`，嵌套在浮层内部的子浮层（含 `teleport`）不会误关祖先浮层；因互斥被关闭时不会将焦点抢回原触发元素。

## Vue 接口

### `VfkPopover`

- **Props**：
  - `modelValue?: boolean`（打开状态，用于 `v-model` 双向绑定；不传时为非受控）
  - `placement?: PopoverPlacement`（默认 `'bottom-start'`）
  - `appearance?: 'normal' | 'inverted' | 'brand'`（默认 `'normal'`）
  - `size?: 'small' | 'medium' | 'large'`（默认 `'medium'`）
  - `withArrow?: boolean`（默认 `false`）
  - `openOnClick?: boolean`（是否允许点击触发元素切换开关，默认 `true`）
  - `openOnHover?: boolean`（默认 `false`）
  - `hoverCloseDelay?: number`（悬停移出后的关闭延迟，单位 `ms`，默认 `200`；非有限数或负数回落为 `200`）
  - `closeOnOutsideClick?: boolean`（默认 `true`）
  - `closeOnEscape?: boolean`（默认 `true`）
  - `offset?: number`（默认 `4`，单位 `px`）
  - `teleport?: boolean`（默认 `false`）
  - `surfaceClass?: PopoverSurfaceClass`（附加到浮层表面元素的类名，`teleport` 开启时同样生效）
  - `surfaceStyle?: StyleValue`（附加到浮层表面元素的样式，不会覆盖内部定位坐标）
  - `role?: 'dialog' | 'alertdialog' | 'region' | 'note'`（浮层语义，默认 `'dialog'`）
  - `ariaLabel?: string`（浮层无障碍名称，`role="dialog"` 时建议传入）
  - `ariaLabelledby?: string`（浮层内部标题元素的 `id`，优先级高于 `ariaLabel`）
- **Emits**：
  - `update:modelValue: [open: boolean]`
  - `open-change: [open: boolean, event: Event | undefined]`（点击触发元素、悬停、`Escape`、外部点击与插槽内 `close()` 均会触发）
- **Slots**：
  - `default`：触发元素（自动注入 `aria-haspopup` / `aria-expanded` / `aria-controls`，默认点击切换开合）
  - `content`：浮层内容，作用域为 `{ close }`
- **Expose**：`{ el, triggerEl, surfaceEl, open, close, toggle, updatePosition }`

## 可访问性与手动验证

- **可访问性**：触发元素自动注入 `aria-haspopup`（取 `role` 对应的语义）、`aria-expanded` 与指向浮层的 `aria-controls`；浮层默认 `role="dialog"`，通过 `ariaLabel` / `ariaLabelledby` 提供名称。浮层不锁定背景焦点，属于非模态浮层；`Escape` 关闭后焦点回到触发元素。适配 `prefers-reduced-motion` 与 `forced-colors`。
- **手动验证**：预览页覆盖三种外观、三档尺寸、八个方位与箭头、悬停触发与延迟配置、`openOnClick` 开关、`surfaceClass` / `surfaceStyle`（含 `teleport`）、受控开合、富内容（输入框与按钮）、点击外部与 `Escape` 关闭，以及浅色/深色主题与品牌色切换。
