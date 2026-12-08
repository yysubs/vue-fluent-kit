# VfkDivider（分隔线）

参照 Fluent 2 Divider 规范，薄封装 `@fluentui/web-components` 的 `<fluent-divider>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-divider>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/divider`

## Vue 接口

### `VfkDivider`

- **Props**：
  - `orientation?: 'horizontal' | 'vertical'`（默认 `'horizontal'`）
  - `alignContent?: 'center' | 'start' | 'end'`（默认 `'center'`，带文字时文字在线上的位置）
  - `appearance?: 'strong' | 'brand' | 'subtle'`（默认不设置，线为 `colorNeutralStroke2`、文字为 `colorNeutralForeground2`；`strong` 为 `colorNeutralStroke1` / `colorNeutralForeground1`，`brand` 为 `colorBrandStroke1` / `colorBrandForeground1`，`subtle` 为 `colorNeutralStroke3` / `colorNeutralForeground3`）
  - `inset?: boolean`（默认 `false`，两端各留 `12px`）
  - `role?: 'separator' | 'presentation'`（默认 `'separator'`；`presentation` 表示纯装饰，读屏忽略）
- **Slots**：
  - `default`：分隔线中间的文字，不传时为纯线条（插槽内容被 `v-if` 关掉时同样按纯线条渲染）
- **Expose**：`{ el }`
- **说明**：垂直方向需要父级有确定高度（元素高度取 `100%`）。

## 可访问性与手动验证

- **可访问性**：官方通过 `ElementInternals` 设置 `role` 与 `aria-orientation`，`role` 属性变化时同步更新；高对比度模式下线条颜色由官方适配为 `WindowText`。
- **手动验证**：预览页覆盖水平 / 垂直、三种 `appearance`、`inset`、文字 `start` / `end` / 居中、`presentation` 角色，以及浅色/深色主题与品牌色切换。
