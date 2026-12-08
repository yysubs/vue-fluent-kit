# VfkSpinner（加载指示器）

参照 Fluent 2 Spinner 规范，薄封装 `@fluentui/web-components` 的 `<fluent-spinner>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-spinner>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/spinner`

## Vue 接口

### `VfkSpinner`

- **Props**：
  - `size?: 'tiny' | 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large' | 'huge'`（默认 `'medium'`，直径依次为 `20` / `24` / `28` / `32` / `36` / `40` / `44px`）
  - `appearance?: 'primary' | 'inverted'`（默认 `'primary'`，品牌色；`inverted` 用在品牌色或深色实底背景上，轨道为半透明白、指示线为 `colorNeutralStrokeOnBrand2`）
- **Slots**：
  - `indicator`：替换默认的圆环指示器
- **Expose**：`{ el }`
- **说明**：无障碍名称通过宿主上的 `aria-label` / `aria-labelledby` 传入（属性自动透传），官方元素自带 `role="progressbar"`，不设置数值属性，读屏按"进行中"处理。

## 可访问性与手动验证

- **可访问性**：保留官方 `role="progressbar"`；圆环动画取自官方，`prefers-reduced-motion: reduce` 下不做改动；高对比度模式下官方隐藏轨道并把指示线改为 `Highlight`。
- **手动验证**：预览页覆盖七档尺寸、两种外观、放在品牌色底上的 `inverted`、带无障碍名称的写法，以及浅色/深色主题与品牌色切换。
