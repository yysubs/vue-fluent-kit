# VfkSpinButton（步进输入框）

参照 Fluent 2 步进输入框规范（`@fluentui/react-spinbutton`），基于 [`VfkInput`](../input/README.md) 组合封装，采用 `type="text"` 与 `inputmode="decimal"` 避免浏览器原生数字控件样式差异与滚轮误改，提供十进制精度舍入、边界裁剪、上下步进按钮及键盘导航。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-text-input>`（经由 `VfkInput` 复用）
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/spin-button`

## 外观与尺寸

- **外观（`appearance`）**：同 `VfkInput`，支持 `outline`（默认）、`underline`、`filled-darker`、`filled-lighter`。
- **尺寸（`size`）**：同 `VfkInput`，支持 `small`、`medium`（默认）、`large`，内置上下步进按钮尺寸随控件尺寸适配。

## Vue 接口

- **Props**：
  - `modelValue?: number | null`（受控数值，用于 `v-model` 双向绑定；未传时为非受控模式）
  - `min?: number`（最小值；非有限数值或 `min > max` 时忽略无效边界）
  - `max?: number`（最大值；非有限数值或 `min > max` 时忽略无效边界）
  - `step?: number`（步进增量，默认 `1`；小于等于 `0`、`NaN` 或 `Infinity` 时回退为 `1`）
  - `stepPage?: number`（翻页步进增量，默认 `step * 10`；非法值回退为 `step * 10`）
  - `precision?: number`（可选小数位数，仅接受 `0` 到 `100` 之间的非负有限整数）
  - `appearance?: 'outline' | 'underline' | 'filled-darker' | 'filled-lighter'`（默认 `'outline'`）
  - `size?: 'small' | 'medium' | 'large'`（默认 `'medium'`）
  - `placeholder?: string`
  - `disabled?: boolean`（默认 `false`）
  - `readonly?: boolean`（默认 `false`）
  - `required?: boolean`（默认 `false`）
  - `name?: string`
  - `hideControls?: boolean`（是否隐藏右侧上下步进按钮，默认 `false`）
  - `invalid?: boolean`（是否处于校验错误状态，透传给 `VfkInput`，默认 `false`）
  - `keyboardStep?: boolean`（是否启用键盘步进键，默认 `true`；设为 `false` 时禁用 `ArrowUp` / `ArrowDown` / `PageUp` / `PageDown` / `Home` / `End` 步进，保留 `Enter` 提交）
  - `strict?: boolean`（是否开启严格数值录入模式，默认 `false`）
  - `incrementLabel?: string`（增加按钮的 `aria-label`，默认 `'增加'`）
  - `decrementLabel?: string`（减少按钮的 `aria-label`，默认 `'减少'`）
- **Emits**：
  - `update:modelValue: [value: number | null]`（步进、键盘跳转、失焦或按 `Enter` 提交后数值变化时触发）
  - `change: [value: number | null, event: Event]`（同上，附带触发事件）
  - `input: [value: number | null, raw: string, event: Event]`（输入为空串或合法完整数字时触发；输入中间态、非法文本或严格模式下越界时触发行为见下）
  - `reject: [reason: SpinButtonRejectReason, raw: string, value: number | null, event: Event]`（`SpinButtonRejectReason = 'invalid' | 'min' | 'max'`，在 `strict` 模式下拒绝非法字符、超精度小数或越界数值时触发）
- **交互与数值规则**：
  - 键入 `'-'`、`'1.'`、`'.5'` 等合法中间态时不覆盖当前显示文本，待失焦（`focusout` / `blur`）、原生 `change` 或非输入法组合态按 `Enter` 时统一校验、裁剪至 `[min, max]` 并按 `precision` 格式化。
  - 默认模式下提交非法文本时恢复为上次有效值；清空并提交时值为 `null`。
  - 开启 `strict` 后，实时拦截非法字符、`precision === 0` 下的小数点、`min >= 0` 下的负号、超出 `precision` 位的小数及不可达的越界数值，即时恢复上一次有效显示文本（含底层 DOM `value`）并派发 `reject` 事件；输入为多位数下界（如 `min = 10` 时键入 `'1'`）或负数上界的可达前缀时允许继续键入（输入态暂不派发越界 `input`），待失焦或按 `Enter` 提交时校验，非法或越界一律回退并派发 `reject`（不自动裁剪为边界值）。输入法组合输入期间暂缓改写，组合结束后再执行校验。
  - 步进运算依据 `precision`、`step` 与当前值的小数位数进行 `Math.round` 十进制舍入，消除浮点累计误差。
  - 支持键盘 `ArrowUp` / `ArrowDown`（`±step`）、`PageUp` / `PageDown`（`±stepPage`）、`Home`（存在 `min` 时跳至 `min`）、`End`（存在 `max` 时跳至 `max`）与 `Enter`（非输入法组合态提交规范化值）；`keyboardStep` 为 `false` 时跳过上述步进按键处理并放行默认行为。
  - 步进按钮设置 `tabindex="-1"` 与 `@mousedown.prevent`，点击时保持输入框焦点；达到 `min` / `max` 或处于 `disabled` / `readonly` 状态时禁用对应按钮。
- **Slots**：
  - `default`：内置标签内容（透传给 `VfkInput` 默认插槽）
  - `start`：自定义前置内容（透传给 `VfkInput` 的 `start` 插槽）
- **Expose**：`{ el, inputRef, focus, blur, select, stepUp, stepDown }`

## 可访问性与手动验证

- **可访问性**：宿主元素绑定 `role="spinbutton"`、`aria-valuemin`、`aria-valuemax`、`aria-valuenow`、`aria-disabled`、`aria-readonly` 与错误态 `aria-invalid`；增加/减少按钮使用原生 `<button type="button">` 并提供 `aria-label`（支持通过 `incrementLabel` / `decrementLabel` 覆盖），输入数字启用 `tabular-nums`，样式适配 `@media (forced-colors: active)` 与 `@media (prefers-reduced-motion: reduce)`。
- **手动验证**：覆盖受控与非受控模式、点击上下步进按钮、键盘增减 / 翻页 / `Home` / `End` 与关闭 `keyboardStep`、小数精度舍入、边界裁剪、非法输入回退、严格数值录入与 `reject` 反馈、空串置 `null`、中间态输入、错误态、禁用与只读态、`hideControls` 及浅色/深色主题切换。
