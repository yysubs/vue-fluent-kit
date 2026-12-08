# VfkImage（图片）

参照 Fluent 2 Image 规范，薄封装 `@fluentui/web-components` 的 `<fluent-image>`，为插槽中的 `<img>` 提供填充方式、形状、边框与阴影。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-image>`（`@fluentui/web-components/image.js`）
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/image`

## Vue 接口

### `VfkImage`

- **Props**：
  - `fit?: 'none' | 'center' | 'contain' | 'cover'`（图片填充方式；`none` 左上角原尺寸裁切，`center` 居中原尺寸裁切；不传时按 `<img>` 自身尺寸显示）
  - `shape?: 'circular' | 'rounded' | 'square'`（默认 `square`，直角；`rounded` 为 `borderRadiusMedium`）
  - `block?: boolean`（默认 `false`；占满一行并让图片宽度跟随容器）
  - `bordered?: boolean`（默认 `false`；`1px` 的 `colorNeutralStroke2` 边框）
  - `shadow?: boolean`（默认 `false`；`shadow4` 阴影）
- **Slots**：
  - `default`：`<img>` / `<picture>` / `<video>` / `<canvas>` 等媒体元素，只有 `<img>` 会应用上述样式
- **Expose**：`{ el }`
- **布局**：宿主带 `vfk-image` 类，为 `inline-block`；使用 `fit` 时需通过 `style` / `class` 给宿主指定宽高，否则百分比尺寸没有参照。
- **属性透传**：`class`、`style` 等属性自动透传到 `<fluent-image>`；`alt` 等图片属性写在插槽内的 `<img>` 上。

## 可访问性与手动验证

- **可访问性**：组件本身不带语义，由插槽内 `<img>` 的 `alt` 提供无障碍描述，装饰性图片由调用方设置 `alt=""`。
- **手动验证**：预览页覆盖交互调试台、四种填充方式、三种形状、`block` / `bordered` / `shadow` 组合，以及浅色/深色主题与品牌色切换。
