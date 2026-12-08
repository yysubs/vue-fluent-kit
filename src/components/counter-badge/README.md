# VfkCounterBadge（计数徽标）

参照 Fluent 2 CounterBadge 规范，薄封装 `@fluentui/web-components` 的 `<fluent-counter-badge>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-counter-badge>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/counter-badge`

## Vue 接口

### `VfkCounterBadge`

- **Props**：
  - `count?: number`（默认 `0`，计数为 `0` 且未开 `showZero` 时徽标内容为空）
  - `overflowCount?: number`（默认 `99`，超过后显示 `99+` 形式）
  - `showZero?: boolean`（默认 `false`，计数为 `0` 时是否显示 `0`）
  - `dot?: boolean`（默认 `false`，只显示圆点不显示数字）
  - `appearance?: 'filled' | 'tint' | 'outline' | 'ghost'`（默认 `'filled'`）
  - `color?: 'brand' | 'danger' | 'important' | 'informative' | 'severe' | 'subtle' | 'success' | 'warning'`（默认 `'brand'`）
  - `size?: 'tiny' | 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large'`（默认 `'medium'`）
  - `shape?: 'circular' | 'rounded' | 'square'`（默认 `'circular'`）
- **Slots**：
  - `start`：前置图标
  - `end`：后置内容
- **Expose**：`{ el }`
- **说明**：显示文本由官方 `displayValue` 计算（`overflowCount` 截断、`dot` 与 `showZero` 分支），与 `VfkBadge` 的外观、颜色、尺寸、形状取值完全一致。

## 可访问性与手动验证

- **可访问性**：徽标本身是纯展示元素，计数变化不会自动播报；需要提醒未读数量时，应在外层或多个徽标的容器上提供 `aria-label`（如"3 条未读"）。
- **手动验证**：预览页覆盖计数截断（`overflowCount`）、`showZero`、`dot`、四种外观 × 常用颜色、六档尺寸、三种形状，以及浅色/深色主题与品牌色切换。
