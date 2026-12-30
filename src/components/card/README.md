# VfkCard / VfkCardHeader / VfkCardPreview / VfkCardFooter（卡片）

参照 Fluent 2 Card 规范（`@fluentui/react-card` 的 `Card`、`CardHeader`、`CardPreview`、`CardFooter`）实现的卡片容器。`@fluentui/web-components` v3 未提供对应自定义元素，使用 Light DOM 结构与库内 Fluent 2 Design Tokens 自研。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **实现方式**：Light DOM 自研，`VfkCard` 负责外观、尺寸与交互状态，`VfkCardHeader`、`VfkCardPreview`、`VfkCardFooter` 负责内容分区
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/card`

## 外观、尺寸与状态

- **外观（`appearance`）**：
  - `filled`（默认）：底色 `colorNeutralBackground1`，阴影 `shadow4`；可交互卡片悬停时升为 `shadow8`，按下时底色 `colorNeutralBackground1Pressed`。
  - `filled-alternative`：底色 `colorNeutralBackground2`，阴影 `shadow4`。
  - `outline`：底色透明，边框 `1px solid colorNeutralStroke1`，无阴影；可交互卡片悬停时底色 `colorSubtleBackgroundHover`、边框 `colorNeutralStroke1Hover`。
  - `subtle`：底色 `colorSubtleBackground`，无边框无阴影；可交互卡片悬停时底色 `colorSubtleBackgroundHover`。
- **尺寸（`size`）**：
  - `small`：内边距 `8px`，圆角 `borderRadiusSmall`（`2px`），分区间距 `8px`。
  - `medium`（默认）：内边距 `12px`，圆角 `borderRadiusMedium`（`4px`），分区间距 `12px`。
  - `large`：内边距 `16px`，圆角 `borderRadiusLarge`（`6px`），分区间距 `16px`。
- **选中态（`selected`）**：底色切为 `colorNeutralBackground1Selected`，边框 `colorNeutralStroke1Selected`，悬停与按下保持选中底色；同时在根节点输出 `data-selected="true"`。仅表达视觉状态，不改变交互语义，也不额外声明 `aria-selected`。
- **选中指示条（`selectionIndicator`）**：默认 `false`。设为 `true`（等价 `'left'`）或指定 `'left' | 'right' | 'top' | 'bottom'` 时，根节点自动附加 `.vfk-selection-indicator` 与对应方向修饰类，并将 `--vfk-indicator-padding-block` / `--vfk-indicator-padding-inline` 绑定为 `var(--vfk-card-padding)`，随 `small` / `medium` / `large` 三档尺寸自动联动；激活状态由 `data-selected="true"` 驱动。详细规则见 [design-tokens.md](../../../docs/design-tokens.md)。
- **禁用态（`disabled`）**：底色 `colorNeutralBackgroundDisabled`、文字 `colorNeutralForegroundDisabled`、边框 `colorNeutralStrokeDisabled`，无阴影；可交互卡片同时设置 `aria-disabled="true"` 并移出 Tab 顺序。禁用时根节点的点击会被阻止并停止冒泡，不派发 `click` 事件，内部按钮的点击不会继续传给外层。
- **可交互（`interactive`）**：整张卡片成为点击区域，鼠标指针为 `pointer`，键盘 `Enter` / `Space` 触发点击；配合 `:focus-visible` 显示 `colorStrokeFocus2` 焦点环。未开启时卡片只是普通容器。
- **分区布局**：卡片为纵向 `flex` 布局，内边距由 `VfkCard` 统一提供。`VfkCardPreview` 左右延伸到卡片边缘，位于首尾时同时贴齐上下边缘，图片由卡片圆角裁切。

## Vue 接口

### `VfkCard`

- **Props**：
  - `appearance?: 'filled' | 'filled-alternative' | 'outline' | 'subtle'`（默认 `'filled'`）
  - `size?: 'small' | 'medium' | 'large'`（默认 `'medium'`）
  - `selected?: boolean`（默认 `false`，仅视觉选中态）
  - `selectionIndicator?: boolean | 'left' | 'right' | 'top' | 'bottom'`（默认 `false`，开启后复用 `.vfk-selection-indicator` 显示选中指示条）
  - `disabled?: boolean`（默认 `false`）
  - `interactive?: boolean`（默认 `false`，开启整卡点击与键盘触发）
- **Emits**：
  - `click: [event: MouseEvent]`（根节点点击时派发；`disabled` 时不派发）
- **Slots**：
  - `default`：卡片内容，通常放置 `VfkCardHeader`、`VfkCardPreview`、`VfkCardFooter`，也可直接放自定义内容
- **Expose**：`{ el }`
- **属性透传**：`class`、`style`、`aria-label` 等属性透传到根节点；可交互卡片通过 `aria-label` 或 `aria-labelledby` 提供无障碍名称。

### `VfkCardHeader`

卡片头部，左侧图片、中部标题与说明、右侧操作。

- **Props**：
  - `header?: string`（标题文案，未传 `#header` 插槽时生效）
  - `description?: string`（说明文案，未传 `#description` 插槽时生效）
- **Slots**：
  - `image`：头部左侧图片或图标
  - `header`：标题内容（优先于 `header` 属性；建议使用 `<h3>` 等标题元素）
  - `description`：说明内容（优先于 `description` 属性）
  - `action`：头部右侧操作（放置按钮或菜单）
- **Expose**：`{ el }`

### `VfkCardPreview`

卡片预览区，用于图片、视频或自定义媒体内容，左右贴齐卡片边缘。

- **Slots**：
  - `default`：预览内容
- **Expose**：`{ el }`

### `VfkCardFooter`

卡片底部操作区，横向排列按钮等内容。

- **Slots**：
  - `default`：底部操作内容
- **Expose**：`{ el }`

## 组合示例

```vue
<VfkCard interactive aria-label="查看 Fluent 2 设计规范">
  <VfkCardHeader header="Fluent 2 设计规范" description="更新于 3 天前">
    <template #image>
      <img src="cover.svg" alt="" width="32" height="32" />
    </template>
    <template #action>
      <VfkButton appearance="subtle" icon-only aria-label="更多操作">…</VfkButton>
    </template>
  </VfkCardHeader>
  <VfkCardPreview>
    <img src="cover.svg" alt="规范封面图" />
  </VfkCardPreview>
  <VfkCardFooter>
    <VfkButton appearance="primary">查看详情</VfkButton>
    <VfkButton appearance="subtle">稍后</VfkButton>
  </VfkCardFooter>
</VfkCard>
```

## 可访问性与手动验证

- **可访问性**：可交互卡片根节点为 `role="button"`、`tabindex="0"`，`Enter` / `Space` 等效点击，`disabled` 时设置 `aria-disabled` 并移出 Tab 顺序；焦点环使用 `colorStrokeFocus2`。卡片头部与底部的独立按钮仍可正常聚焦操作，但点击会冒泡触发整卡点击，业务侧需要时可调用 `event.stopPropagation()` 阻止。`selected` 只表达视觉状态，不向读屏声明选中语义。卡片内的图片需要业务侧提供 `alt`，装饰性图片用空 `alt`。`VfkCardPreview` 的媒体按内容自适应宽度，建议提供固定宽高比避免布局跳动。
- **手动验证**：预览页覆盖四种外观、三档尺寸、`selected` 与 `disabled` 状态、可交互卡片的鼠标与键盘触发、带图片预览与头部操作的结构组合，并检查浅色/深色主题、品牌色切换、高对比度与降级动效。
