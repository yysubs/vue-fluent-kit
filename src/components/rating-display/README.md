# VfkRatingDisplay（评分展示）

参照 Fluent 2 RatingDisplay 规范，薄封装 `@fluentui/web-components` 的 `<fluent-rating-display>`，用于只读展示评分值与评价数量。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-rating-display>`（`@fluentui/web-components/rating-display.js`）
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/rating-display`

## Vue 接口

### `VfkRatingDisplay`

- **Props**：
  - `value?: number`（评分值，按 `0.5` 取整后显示，默认 `0`）
  - `max?: number`（满分，决定图标数量，需为大于 `1` 的整数，默认 `5`）
  - `count?: number`（评价数量，按当前语言格式化后显示在评分值右侧；不传时不显示）
  - `color?: 'neutral' | 'brand' | 'marigold'`（默认 `'marigold'`）
  - `size?: 'small' | 'medium' | 'large'`（默认 `'medium'`，图标 `12` / `16` / `20px`）
  - `compact?: boolean`（默认 `false`；只显示一个按比例填充的图标，配合 `value` 适合放在紧凑列表中）
- **Slots**：
  - `icon`：自定义评分图标的 SVG 内容，按 `viewBox="0 0 20 20"` 绘制（例如若干 `<path>`），只取内部内容
  - `value`：替换评分值文字
  - `count`：替换评价数量文字
- **Expose**：`{ el }`
- **属性透传**：`aria-label` / `aria-labelledby`、`class`、`style` 等属性自动透传到 `<fluent-rating-display>`。

## 可访问性与手动验证

- **可访问性**：官方元素带 `role="img"`，图标与数值文字均为 `aria-hidden`，调用方必须传入 `aria-label` / `aria-labelledby`，例如 `aria-label="评分 4.5，满分 5，共 1234 条评价"`。高对比度模式下图标改用系统色描边。
- **手动验证**：预览页覆盖交互调试台、不同分值、三种颜色、三档尺寸、`compact` 模式、自定义图标与评价数量，以及浅色/深色主题与品牌色切换。
