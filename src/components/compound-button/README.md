# VfkCompoundButton（复合按钮）

参照 Fluent 2 CompoundButton 规范，薄封装 `@fluentui/web-components` 的 `<fluent-compound-button>`，在主文案下方附带一段说明文字。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-compound-button>`（`@fluentui/web-components/compound-button.js`）
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/compound-button`

## Vue 接口

### `VfkCompoundButton`

- **Props**：与 `VfkButton` 一致
  - `appearance?: 'secondary' | 'primary' | 'outline' | 'subtle' | 'transparent'`（默认 `'secondary'`）
  - `shape?: 'rounded' | 'circular' | 'square'`（默认 `'rounded'`）
  - `size?: 'small' | 'medium' | 'large'`（默认 `'medium'`）
  - `type?: 'button' | 'submit' | 'reset'`（默认 `'button'`）
  - `disabled?: boolean`（默认 `false`）
  - `disabledFocusable?: boolean`（默认 `false`）
  - `iconOnly?: boolean`（未传时当无默认插槽且存在 `start` 或 `end` 插槽自动开启）
- **Emits**：
  - `click: [event: MouseEvent]`（当 `disabled` 或 `disabledFocusable` 为 `true` 时阻止冒泡并拦截触发）
- **Slots**：
  - `default`：主文案
  - `description`：主文案下方的说明文字（映射到 `slot="description"`）
  - `start`：前置图标或装饰内容（映射到 `slot="start"`）
  - `end`：后置图标或装饰内容（映射到 `slot="end"`）
- **Expose**：`{ el, focus, blur }`
- **属性透传**：`class`、`style` 等属性自动透传到 `<fluent-compound-button>`。

## 可访问性与手动验证

- **可访问性**：保留官方 `role="button"`、键盘空格 / Enter 激活与焦点环；说明文字位于按钮内部，读屏会连同主文案一起读出。仅图标按钮的可访问名称由调用方通过 `aria-label` 提供。
- **手动验证**：预览页覆盖五种外观、三种尺寸与形状、带前后置图标、禁用与可聚焦禁用，并检查浅色/深色主题、品牌色切换与键盘焦点。
