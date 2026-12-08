# VfkSkeleton / VfkSkeletonItem（骨架屏）

参照 Fluent 2 Skeleton 规范（`@fluentui/react-skeleton` 的 `Skeleton` 与 `SkeletonItem`）实现的骨架屏。`@fluentui/web-components` v3 未提供对应自定义元素，使用 Light DOM 结构与库内 Fluent 2 Design Tokens 自研。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **实现方式**：Light DOM 自研，`VfkSkeleton` 负责动画、外观与无障碍语义，`VfkSkeletonItem` 负责单个占位块
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/skeleton`

## 形状、尺寸与动画

- **形状（`shape`）**：`rectangle`（默认，宽 `100%`，高度取 `size`，圆角 `borderRadiusMedium`）、`circle`（宽高相等，圆角 `50%`）、`square`（宽高相等，直角）。
- **尺寸（`size`）**：`8`、`12`、`14`、`16`、`20`、`22`、`24`、`28`、`32`、`36`、`40`、`48`、`52`、`56`、`64`、`72`、`92`、`96`、`120`、`128`（单位 `px`，默认 `16`）。
- **动画（`animation`）**：`wave`（默认，`3s ease-in-out` 循环扫光）或 `pulse`（`1s` 透明度脉冲）。
- **外观（`appearance`）**：`opaque`（默认，底色 `colorNeutralStencil1`，扫光 `colorNeutralStencil2`）与 `translucent`（底色 `colorNeutralStencil1Alpha`，扫光 `colorNeutralStencil2Alpha`，适合叠在图片或卡片上）。

## Vue 接口

### `VfkSkeleton`

骨架屏容器，向下传递 `animation` 与 `appearance`。

- **Props**：
  - `animation?: 'wave' | 'pulse'`（默认 `'wave'`）
  - `appearance?: 'opaque' | 'translucent'`（默认 `'opaque'`）
  - `label?: string`（读屏播报文案，默认 `'正在加载'`；传空字符串则不渲染隐藏文案）
- **Slots**：
  - `default`：`VfkSkeletonItem` 列表，也可放任意布局容器
- **Expose**：`{ el }`
- **属性透传**：`class`、`style` 等属性透传到容器，可用于设置间距、列宽等布局。

### `VfkSkeletonItem`

单个占位块，可独立使用，也可放在 `VfkSkeleton` 内继承动画与外观。

- **Props**：
  - `shape?: 'rectangle' | 'circle' | 'square'`（默认 `'rectangle'`）
  - `size?: 8 | 12 | ... | 128`（默认 `16`）
  - `animation?: 'wave' | 'pulse'`（不传时使用父级 `VfkSkeleton` 的 `animation`，独立使用时默认 `'wave'`）
  - `appearance?: 'opaque' | 'translucent'`（不传时使用父级 `VfkSkeleton` 的 `appearance`，独立使用时默认 `'opaque'`）
- **Expose**：`{ el }`
- **属性透传**：`class`、`style` 等属性透传到占位块，例如给 `rectangle` 指定固定宽度。

## 组合示例

```html
<VfkSkeleton>
  <div style="display: flex; gap: 12px">
    <VfkSkeletonItem shape="circle" :size="40" />
    <div style="flex: 1">
      <VfkSkeletonItem :size="14" style="width: 40%; margin-bottom: 8px" />
      <VfkSkeletonItem :size="12" style="width: 70%" />
    </div>
  </div>
</VfkSkeleton>
```

## 可访问性与手动验证

- **可访问性**：容器声明 `aria-busy="true"`，视觉隐藏的 `label` 文案使用 `role="status"` 供读屏播报，避免容器同时处于 busy 与 live region 状态导致播报被推迟；占位块统一 `aria-hidden="true"`，不参与读屏与 Tab 焦点。骨架屏应只用于加载占位，加载完成后移除并替换为真实内容；同时适配 `prefers-reduced-motion`（关闭扫光与脉冲）与 `forced-colors`。
- **手动验证**：预览页覆盖三种形状、全部尺寸、`wave` / `pulse` 动画、`opaque` / `translucent` 外观、组合卡片与列表占位，并检查浅色/深色主题、降级动效与品牌色切换。
