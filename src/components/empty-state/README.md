# VfkEmptyState（空状态占位）

用于列表为空、筛选无结果或尚未创建内容时的空状态占位容器。`@fluentui/web-components` v3 未提供对应自定义元素，使用 Light DOM 结构与库内 Fluent 2 Design Tokens 自研。通用约定见 [components.md](../../../docs/components.md)，变量规范见 [design-tokens.md](../../../docs/design-tokens.md)。

- **实现方式**：Light DOM 自研，按需渲染图标、标题、描述与操作四个分区
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/empty-state`

## 外观、尺寸与对齐

- **外观（`appearance`）**：
  - `dashed`（默认）：虚线边框 `var(--strokeWidthThin) dashed var(--colorNeutralStroke1)`，背景取 `var(--vfk-empty-state-bg, transparent)`。
  - `plain`：无边框，背景取 `var(--vfk-empty-state-bg, transparent)`。
- **尺寸（`size`）**：
  - `small`：内边距 `var(--spacingVerticalM) var(--spacingHorizontalM)`，分区间距 `var(--spacingVerticalS)`，标题字号 `fontSizeBase300`，描述字号 `fontSizeBase200`。
  - `medium`（默认）：内边距 `var(--spacingVerticalXXL) var(--spacingHorizontalL)`，分区间距 `var(--spacingVerticalM)`，标题字号 `fontSizeBase400`，描述字号 `fontSizeBase300`。
  - `large`：内边距 `40px var(--spacingHorizontalXL)`，分区间距 `var(--spacingVerticalM)`，圆角 `var(--borderRadiusLarge)`。
- **对齐（`align`）**：
  - `center`（默认）：水平居中对齐，文字与操作区均居中。
  - `start`：起始侧对齐，文字与操作区靠左排列（随文字方向自动镜像）。
- **自定义背景变量**：
  - `--vfk-empty-state-bg`：设置于宿主或祖先节点上，覆盖默认透明背景（例如设为 `var(--colorNeutralBackground2)` 形成柔和底色容器）。

## Vue 接口

### `VfkEmptyState`

- **Props**：
  - `title?: string`（标题文案，未传 `#title` 插槽时生效）
  - `description?: string`（描述文案，未传 `#default` 插槽时生效）
  - `appearance?: 'dashed' | 'plain'`（默认 `'dashed'`）
  - `size?: 'small' | 'medium' | 'large'`（默认 `'medium'`）
  - `align?: 'center' | 'start'`（默认 `'center'`）
- **Slots**：
  - `icon`：装饰性图标或插画区域（外层自动标记 `aria-hidden="true"`）
  - `title`：自定义标题内容（优先于 `title` 属性）
  - `default`：自定义描述内容（优先于 `description` 属性；直接子元素 `<p>` 默认去除外边距）
  - `actions`：底部操作按钮区
- **Expose**：`{ el }`
- **属性转发**：`class`、`style`、`role`、`aria-label` 等属性自动转发到根节点。
- **按需渲染**：四个分区仅在对应插槽或属性有内容时渲染 DOM 节点，避免空节点产生多余间距。

## 组合示例

```vue
<VfkEmptyState
  title="暂无匹配结果"
  description="尝试调整筛选条件或重置搜索关键词。"
>
  <template #icon>
    <SearchIcon />
  </template>
  <template #actions>
    <VfkButton appearance="primary" size="small">重置筛选</VfkButton>
    <VfkButton appearance="subtle" size="small">新建条目</VfkButton>
  </template>
</VfkEmptyState>
```

## 可访问性与手动验证

- **可访问性**：`#icon` 插槽外层声明 `aria-hidden="true"`，避免纯装饰图标干扰读屏。若空状态承载需要即时播报的筛选结果，可在宿主节点上补充 `role="status"` 或 `aria-live="polite"`。高对比度模式（`forced-colors: active`）下 `dashed` 边框自动映射为 `CanvasText`。
- **手动验证**：预览页覆盖两种外观、三档尺寸、两种对齐方式、`--vfk-empty-state-bg` 背景覆盖、按需分区显隐、带操作按钮场景，以及浅色/深色主题与品牌色切换。
