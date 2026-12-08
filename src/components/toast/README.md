# VfkToaster / VfkToast（消息提示）

参照 Fluent 2 Toast 规范（`@fluentui/react-toast`）实现的消息提示组件。`@fluentui/web-components` v3 未提供对应自定义元素，使用 Light DOM 结构与库内 Fluent 2 Design Tokens 自研。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **实现方式**：Light DOM 自研，`VfkToaster` 为 fixed 定位的消息容器（层级 `zIndexMessages`），`VfkToast` 为单条消息
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/toast`

## 外观、语义与位置

- **外观（`appearance`）**：`bar`（默认，窄条，圆角 `borderRadiusMedium`，阴影 `shadow8`）、`body`（卡片式，可承载图标、正文、操作区，圆角 `borderRadiusLarge`，边框 `colorNeutralStroke2`，阴影 `shadow16`）。
- **语义（`intent`）**：`info`（默认）、`success`、`warning`、`error`；状态图标与强调色取 `colorBrandForeground1` / `colorPaletteGreenForeground1` / `colorPaletteDarkOrangeForeground1` / `colorPaletteRedForeground1`。
- **位置（`position`）**：`top-start` / `top-center` / `top-end` / `bottom-start` / `bottom-center` / `bottom-end`（默认 `bottom-end`），容器四边留白 `24px`，单条消息最大宽度 `488px`。

## 调用方式

### 声明式（v-model）

```html
<VfkToaster v-model="toasts" position="bottom-end" />
```

消息数组元素为 `VfkToastItem`（`id` / `title` / `body` / `intent` / `appearance` / `timeout` / `closable` / `closeLabel`）。容器负责自动关闭倒计时、悬停暂停与离场动画，移除后同步发出 `update:modelValue`。默认插槽可用作用域 `{ item, dismiss, leaving }` 完全自定义单条消息的渲染，悬停/焦点暂停与离场动画由容器的承载层统一处理。

### 命令式（useToaster）

```ts
const { toasts, toast, info, success, warning, error, dismiss, clear } = useToaster()
const id = success('已保存', { body: '更改已同步到云端' })
```

`useToaster()` 维护自己的 `toasts` 数组，绑定到 `<VfkToaster v-model="toasts">` 后即可用平级的 `success()` / `error()` 等快捷方法发出消息；快捷方法返回自动生成的 `id`，配合 `dismiss(id)` 与 `clear()` 使用。

## Vue 接口

### `VfkToaster`

- **Props**：
  - `modelValue?: VfkToastItem[]`（消息列表，用于 `v-model` 双向绑定，默认空数组）
  - `position?: ToastPosition`（默认 `'bottom-end'`）
  - `timeout?: number`（自动关闭毫秒数，默认 `3000`；`0` 表示不自动关闭；消息可单独用 `timeout` 覆盖）
  - `pauseOnHover?: boolean`（默认 `true`，悬停时暂停该条消息的倒计时）
  - `teleport?: boolean`（默认 `false`；开启后容器挂载到 `body`，会脱离局部主题容器并失去继承的主题变量）
  - `closeLabel?: string`（默认 `'关闭'`，消息可通过 `item.closeLabel` 覆盖）
- **Emits**：
  - `update:modelValue: [items: VfkToastItem[]]`
  - `dismiss: [item: VfkToastItem]`（点击关闭按钮或自动关闭时触发）
- **Slots**：
  - `default`（作用域 `{ item, dismiss, leaving }`）：自定义单条消息渲染，回退为内置 `VfkToast`
- **Expose**：`{ el }`

### `VfkToast`

单条消息，可独立使用（此时自动关闭由业务自行处理），或经 `VfkToaster` 内部渲染。

- **Props**：
  - `title?: string` / `body?: string`
  - `intent?: ToastIntent`（默认 `'info'`）
  - `appearance?: ToastAppearance`（默认 `'bar'`）
  - `closable?: boolean`（默认 `true`）
  - `closeLabel?: string`（默认 `'关闭'`）
  - `leaving?: boolean`（离场动画状态，由 `VfkToaster` 管理）
- **Emits**：
  - `dismiss: []`（点击关闭按钮时触发）
- **Slots**：
  - `title`：标题内容
  - `default`：正文内容
  - `actions`：操作按钮区

### `useToaster()`

见上方「命令式」用法，返回 `{ toasts, toast, info, success, warning, error, dismiss, clear }`。

## 行为与边界

- **自动关闭**：默认 `3000ms`；`timeout` 为 `0` 时不自动关闭；悬停倒计时按剩余时间续表。
- **离场动画**：点击关闭或超时后先播放 `200ms`（`durationNormal`）离场动画再移除；业务直接修改数组移除的消息不播离场动画。
- **渲染 key**：优先取 `item.id`，未提供 `id` 的消息按数组下标兜底；建议业务传入稳定 `id`。
- **多容器**：每个 `VfkToaster` 管理自己的消息列表与计时器，可在不同位置放置多个容器。

## 可访问性与手动验证

- **可访问性**：单条消息使用 `role="status"`（隐式 `aria-live="polite"`），`error` 语义使用 `role="alert"`（隐式 `aria-live="assertive"`）；容器不再重复声明 `aria-live`，避免读屏重复播报；关闭按钮默认无障碍名称「关闭」，可用 `closeLabel` 覆盖；适配 `prefers-reduced-motion` 与 `forced-colors`。
- **手动验证**：预览页覆盖四种语义、两种外观、六个位置、自动关闭与悬停暂停、声明式与命令式调用、`teleport` 挂载、自定义插槽内容，以及浅色/深色主题与品牌色切换。
