# VfkNavDrawer / VfkNavItem（侧栏导航）

参照 Fluent 2 侧栏导航规范，使用 `VfkDrawer`（`inline` 类型）承载 `VfkTree` 导航列表，并按 Fluent 2 Design Tokens 自研导航项外观。官方 `@fluentui/web-components` v3 未提供 `<fluent-nav>` 自定义元素。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **实现方式**：Light DOM 组合，`VfkNavDrawer` 负责内嵌抽屉外壳、选中值同步与头部/底部区域，`VfkNavItem` 基于 `VfkTreeItem` 提供导航项外观与插槽
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/nav-drawer`

## 外观与尺寸

- **抽屉**：固定为 `inline` 类型，默认宽度 `260px`，底色 `colorNeutralBackground4`，高度跟随父容器；主体在头部与底部之间滚动。
- **导航项**：
  - 圆角 `borderRadiusMedium`，内边距 `spacingVerticalMNudge spacingHorizontalS spacingVerticalMNudge spacingHorizontalMNudge`，最小高度 `40px`，排版 `body1`，默认文字 `colorNeutralForeground2`。
  - 悬停底色 `colorNeutralBackground4Hover`，按下底色 `colorNeutralBackground4Pressed`。
  - 选中项文字使用 `fontWeightSemibold`，图标为 `colorNeutralForeground2BrandSelected`，左侧显示 `4×20px` 的品牌色竖条（`colorCompoundBrandForeground1`，圆角 `borderRadiusCircular`）。
- **层级**：在 `VfkNavItem` 的 `items` 插槽中嵌套 `VfkNavItem` 形成可展开分组；分组项可用 `:selectable="false"` 只负责展开收起，不参与选中。
- **焦点环**：沿用 `VfkTreeItem` 的 `colorStrokeFocus2` 内嵌焦点环，方向键在导航项之间移动焦点。

## Vue 接口

### `VfkNavDrawer`

- **Props**：
  - `modelValue?: string`（当前选中导航项的 `value`，用于 `v-model` 双向绑定）
  - `title?: string`（头部标题文案，未传 `#header` 插槽时生效）
  - `width?: string`（默认 `'260px'`，映射到抽屉的 `--drawer-width`）
  - `ariaLabel?: string`（导航区无障碍名称，默认 `'主导航'`）
- **Emits**：
  - `update:modelValue: [value: string]`
  - `change: [value: string, event: Event]`
- **Slots**：
  - `header`：头部内容（优先于 `title` 属性，适合放品牌标识）
  - `header-actions`：头部右侧操作区
  - `default`：导航项列表（放置 `VfkNavItem`）
  - `footer`：底部区域（放置版本号、设置入口等）
- **Expose**：`{ el, focus, blur }`
- **属性透传**：`class`、`style` 等属性透传到抽屉宿主元素。

### `VfkNavItem`

- **Props**：
  - `value: string`（导航项唯一标识，与 `VfkNavDrawer` 的 `v-model` 对应）
  - `label?: string`（导航项文案，未传默认插槽时生效）
  - `selectable?: boolean`（默认 `true`；设为 `false` 时点击仅切换展开收起，不改变当前选中项）
  - `expanded?: boolean`（是否展开子级导航项，支持 `v-model:expanded`；未传时由用户点击自由切换）
- **Emits**：
  - `select: [selected: boolean, event: Event]`
  - `update:expanded: [expanded: boolean]`
  - `toggle: [expanded: boolean, event: Event]`
- **Slots**：
  - `default`：导航项内容（优先于 `label` 属性）
  - `start`：文案前置内容（如图标）
  - `end`：紧贴文案后的内容
  - `aside`：行尾右对齐区域（如计数或操作按钮；其中的交互元素不会误触导航项）
  - `items`：子级 `VfkNavItem`，用于可展开分组
  - `chevron`：自定义展开/收起箭头
- **Expose**：`{ el, focus, blur, toggleExpansion }`

## 组合示例

```vue
<script setup lang="ts">
import { ref } from 'vue'

const current = ref('overview')
</script>

<template>
  <VfkNavDrawer v-model="current" title="Fluent 示例">
    <VfkNavItem value="overview" label="概览">
      <template #start><span class="nav-icon">▦</span></template>
    </VfkNavItem>

    <VfkNavItem value="components" label="组件" :selectable="false">
      <template #items>
        <VfkNavItem value="button" label="按钮" />
        <VfkNavItem value="input" label="输入框" />
      </template>
    </VfkNavItem>

    <template #footer>
      <span class="nav-version">Fluent 2</span>
    </template>
  </VfkNavDrawer>
</template>
```

## 可访问性与手动验证

- **可访问性**：抽屉宿主设置 `role="navigation"`，并通过 `aria-label`（默认「主导航」）提供无障碍名称；导航项保留官方 `role="tree"` / `role="treeitem"`、`aria-selected`、`aria-expanded` 与 focusgroup 方向键导航（`ArrowUp` / `ArrowDown` 移动焦点，`ArrowRight` 展开，`ArrowLeft` 收起，`Enter` / `Space` 选中或切换分组）。选中状态通过 `aria-selected` 暴露，左侧竖条仅作视觉强调。
- **手动验证**：预览页覆盖受控 `v-model` 选中、头部标题与右侧操作、底部区域、图标与计数插槽、可展开分组、默认 `260px` 宽度以及浅色/深色主题、品牌色切换、高对比度与键盘方向键导航。
