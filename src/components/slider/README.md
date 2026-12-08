# VfkSlider（滑块）

参照 Fluent 2 Slider 规范，薄封装 `@fluentui/web-components` 的 `<fluent-slider>`，提供数值 `v-model` 双向绑定。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-slider>`（`@fluentui/web-components/slider.js`）
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/slider`

## Vue 接口

### `VfkSlider`

- **Props**：
  - `modelValue?: number`（当前数值，用于 `v-model` 双向绑定；不传时为非受控用法，初始值取官方默认的区间中点，数值变化只通过 `change` 事件获取）
  - `min?: number`（默认 `0`）
  - `max?: number`（默认 `100`）
  - `step?: number`（不传时不写入 `step` 属性，官方按 `1` 递增且轨道不显示刻度；传入后在轨道上显示刻度标记）
  - `size?: 'small' | 'medium'`（默认 `'medium'`，滑块直径 `16` / `20px`，轨道厚度 `2` / `4px`）
  - `orientation?: 'horizontal' | 'vertical'`（默认 `'horizontal'`；`vertical` 时高度由调用方通过 `style` 指定，最小 `120px`）
  - `disabled?: boolean`（默认 `false`）
  - `valueTextFormatter?: (value: number) => string`（生成读屏用的 `aria-valuetext`，例如返回 `30%`；不传或传入 `undefined` 时使用空函数，不设置 `aria-valuetext`）
- **Emits**：
  - `update:modelValue: [value: number]`
  - `change: [value: number, event: Event]`（拖动滑块、点击轨道、键盘方向键 / Home / End 调整数值时触发；禁用态下忽略变更事件）
- **受控同步**：
  - 将 `modelValue` 夹到 `min` / `max` 之间后同步为底层 `<fluent-slider>` 的 `value`；若父级受控未更新，下一轮微任务恢复底层状态。
  - 不符合 `step` 的数值由官方元素取整，取整后的结果通过 `update:modelValue` 回传。
  - 未禁用时，`min` / `max` 变化导致当前数值被官方元素夹到新区间，同样通过 `update:modelValue` 回传。
- **Slots**：
  - `thumb`：替换默认的圆形滑块，内容由调用方自行设定尺寸
- **Expose**：`{ el, focus, blur }`
- **布局**：官方元素为 `inline-grid`，最小宽度 `120px`；需要撑满容器时通过 `style="width: 100%"` 指定。
- **属性透传**：`id`、`name`、`aria-label` / `aria-labelledby`、`class`、`style` 等属性自动透传到 `<fluent-slider>`。

## 可访问性与手动验证

- **可访问性**：保留官方 `role="slider"`、`aria-valuenow` / `aria-valuemin` / `aria-valuemax` 与键盘操作；调用方需通过 `aria-label` / `aria-labelledby` 或关联的 `<label>` 提供无障碍名称。官方元素在数值变化时同步更新 ARIA 属性；高对比度模式下轨道、填充与滑块改用系统色。
- **手动验证**：预览页覆盖交互调试台、两档尺寸、水平 / 垂直方向、带刻度的步进与 `valueTextFormatter`、禁用态、自定义滑块，以及浅色/深色主题与品牌色切换。
