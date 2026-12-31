# VfkMessageBubble / useMessageBubble（锚点提示气泡）

参照 Fluent 2 设计规范实现的锚点跟随自动消失提示气泡。用于围绕任意外部 DOM 元素、矩形区域或视口坐标弹出轻量语义反馈（如「已复制」「保存成功」「操作受限」）。通用约定见 [components.md](../../../docs/components.md)，变量规范见 [design-tokens.md](../../../docs/design-tokens.md)。

- **实现方式**：Light DOM，复用共享浮层定位工具计算方位翻转、视口边缘留白与箭头坐标
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/message-bubble`

## 外观与语义色

- **五档语义色（`intent`）**：
  - `neutral`（默认）：`colorNeutralBackground1` 底色、`colorNeutralForeground1` 文字、`colorNeutralStroke1` 边框，默认无图标。
  - `info`：`colorBrandBackground2` 底色、`colorBrandForeground2` 文字、`colorBrandStroke2` 边框，内置信息图标。
  - `success`：`colorStatusSuccessBackground1` 底色、`colorStatusSuccessForeground1` 文字、`colorStatusSuccessBorder1` 边框，内置成功图标。
  - `warning`：`colorStatusWarningBackground1` 底色、`colorStatusWarningForeground1` 文字、`colorStatusWarningBorder1` 边框，内置警告图标。
  - `error`：`colorStatusDangerBackground1` 底色、`colorStatusDangerForeground1` 文字、`colorStatusDangerBorder1` 边框，内置错误图标。
- **箭头（`withArrow`）**：默认开启，使用 `8×8px` 旋转方块并跟随当前语义色底色与边框。
- **层级与尺寸**：支持原生 Popover API 的浏览器下气泡启用 `popover="manual"` 并调用 `showPopover()` 进入浏览器 Top Layer，可直接覆盖在模态 `VfkDialog` 及其遮罩上方；不支持 Popover API 的环境保持 `position: fixed` 与 `zIndexMessages` 层级展示。圆角 `borderRadiusMedium`，阴影 `shadow16`（使用 `filter: drop-shadow` 让箭头轮廓与气泡一体投影）。

## 锚点与交互

- **锚点类型（`anchor`）**：
  - `Element`：实时读取元素 `getBoundingClientRect()`；元素未挂载或已从文档移除时自动隐藏。
  - `AnchorRect`：传入 `{ left, top, width, height, right?, bottom? }` 矩形对象。
  - `FloatingPoint`：传入 `{ x, y }` 视口坐标点（按宽高 `0×0` 矩形锚定）。
- **定时自动关闭（`duration`）**：默认 `1800` ms；设为 `0` 表示不自动关闭；非有限数或负数回落为 `1800`。打开态下 `anchor`、`message`、`intent`、`duration` 或 `triggerKey` 变化时重新定位并重置计时器。
- **全局交互收起（`closeOnInteract`）**：默认 `true`；在气泡打开后的下一次交互中，点击气泡之外、滚动页面、按下非修饰键（`Escape` 交由共享 Escape 栈处理）或窗口失焦时收起。设为 `false` 时忽略外部点击与滚动收起，滚动期间实时重新定位。
- **`Escape` 收起（`closeOnEscape`）**：默认 `true`；接入共享 Escape 栈，按后开先关顺序消费 `Escape` 并关闭气泡。

## Vue 接口

### `VfkMessageBubble`

- **Props**：
  - `modelValue?: boolean`（打开状态，用于 `v-model` 双向绑定，默认 `false`）
  - `anchor?: MessageBubbleAnchor | null`（外部 DOM 元素、矩形或 `{ x, y }` 坐标）
  - `message?: string`（气泡文案，未传默认插槽时生效）
  - `intent?: 'neutral' | 'info' | 'success' | 'warning' | 'error'`（默认 `'neutral'`）
  - `placement?: FloatingPlacement`（八方位，默认 `'top'`）
  - `withArrow?: boolean`（默认 `true`）
  - `offset?: number`（与锚点的基础间距，单位 `px`，默认 `6`）
  - `duration?: number`（自动关闭时长，单位 `ms`，默认 `1800`，`0` 为不自动关闭）
  - `closeOnInteract?: boolean`（默认 `true`）
  - `closeOnEscape?: boolean`（默认 `true`）
  - `teleport?: boolean`（是否挂载到 `body`，默认 `true`）
  - `teleportTo?: string | HTMLElement | null`（自定义挂载目标选择器或 DOM 元素；未指定或目标不可用时回落至 `'body'`，仅在 `teleport` 为 `true` 时生效）
  - `role?: 'status' | 'alert'`（未传入时 `warning` / `error` 为 `'alert'`，其余为 `'status'`）
  - `surfaceClass?: MessageBubbleSurfaceClass`（附加到气泡表面元素的类名）
  - `surfaceStyle?: StyleValue`（附加到气泡表面元素的样式，不覆盖内部定位坐标）
  - `ariaLabel?: string`（无障碍名称）
  - `triggerKey?: string | number`（重复触发标识，变化时重置自动关闭倒计时）
- **Emits**：
  - `update:modelValue: [open: boolean]`
  - `close: [reason: 'timeout' | 'interact' | 'escape' | 'programmatic']`
- **Slots**：
  - `default`：自定义正文内容（优先于 `message`）
  - `icon`：自定义前置图标（覆盖内置语义图标）
- **Expose**：`{ el, updatePosition, close }`

### `useMessageBubble()`

维护响应式的气泡状态并生成可直接绑定到 `<VfkMessageBubble>` 的 `bubbleProps`：

- `state`：当前响应式状态对象
- `bubbleProps`：`ComputedRef<MessageBubbleBindings>`（含 `modelValue`、`anchor`、`teleportTo`、`onUpdate:modelValue` 等）
- `show(message: string, options?: MessageBubbleShowOptions): void`
- `neutral(message: string, options?: MessageBubbleShortcutOptions): void`
- `info(message: string, options?: MessageBubbleShortcutOptions): void`
- `success(message: string, options?: MessageBubbleShortcutOptions): void`
- `warning(message: string, options?: MessageBubbleShortcutOptions): void`
- `error(message: string, options?: MessageBubbleShortcutOptions): void`
- `hide(): void`

```vue
<script setup lang="ts">
import { VfkButton, VfkMessageBubble, useMessageBubble } from '@yysubs/vue-fluent-kit'

const { bubbleProps, success } = useMessageBubble()

function onCopy(event: MouseEvent) {
  success('已复制', { anchor: event.currentTarget as HTMLElement })
}
</script>

<template>
  <VfkButton @click="onCopy">复制</VfkButton>
  <VfkMessageBubble v-bind="bubbleProps" />
</template>
```

## 可访问性与手动验证

- **可访问性**：`neutral` / `info` / `success` 默认使用 `role="status"`（`aria-live="polite"`），`warning` / `error` 默认使用 `role="alert"`（`aria-live="assertive"`）；支持 `Escape` 收起，适配 `prefers-reduced-motion` 与 `forced-colors`。
- **手动验证**：预览页覆盖五档语义色、八个方位与箭头、DOM 元素锚点与点击坐标 `{ x, y }` 锚定、自定义自动关闭时长与 `duration="0"`、全局交互收起开关、模态 `VfkDialog` 内触发气泡（验证 Top Layer 展示且首次 `Escape` 仅关闭气泡）、`useMessageBubble()` 快捷调用以及浅色/深色主题切换。
